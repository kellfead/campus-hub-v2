const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");
const DB_PATH = path.join(__dirname, "data", "db.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

function sendJSON(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Некорректный JSON в теле запроса"));
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    return res.end();
  }

  try {
    // GET /api/data
    if (req.method === "GET" && pathname === "/api/data") {
      if (parsedUrl.searchParams.get("fail") === "1") {
        return sendJSON(res, 503, {
          error: "Сервер CampusHub временно недоступен (тестовая ошибка 503)"
        });
      }
      return sendJSON(res, 200, readDB());
    }

    // POST /api/products
    if (req.method === "POST" && pathname === "/api/products") {
      const body = await parseBody(req);
      const name = String(body.name || "").trim();
      const category = String(body.category || "Курсы").trim();
      const price = Number(body.price);
      const quantity = Number(body.quantity);

      if (!name || !Number.isFinite(price) || price <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
        return sendJSON(res, 400, { error: "Укажите корректное название, цену (> 0) и целое количество (> 0)." });
      }

      const db = readDB();
      const nextId = db.products.length ? Math.max(...db.products.map((p) => p.id)) + 1 : 1;
      const newProduct = { id: nextId, name, price, quantity, category };
      db.products.push(newProduct);
      writeDB(db);
      return sendJSON(res, 201, newProduct);
    }

    // DELETE /api/products/:id
    if (req.method === "DELETE" && pathname.startsWith("/api/products/")) {
      const id = Number(pathname.split("/").pop());
      const db = readDB();
      const prevLen = db.products.length;
      db.products = db.products.filter((p) => p.id !== id);
      if (db.products.length === prevLen) {
        return sendJSON(res, 404, { error: `Товар с ID #${id} не найден.` });
      }
      writeDB(db);
      return sendJSON(res, 200, { deletedId: id });
    }

    // POST /api/students
    if (req.method === "POST" && pathname === "/api/students") {
      const body = await parseBody(req);
      const name = String(body.name || "").trim();
      const group = String(body.group || "").trim();
      const grades = Array.isArray(body.grades) ? body.grades.map(Number) : [];
      const isHonors = Boolean(body.isHonors);

      if (!name || !group) {
        return sendJSON(res, 400, { error: "Укажите ФИО студента и учебную группу." });
      }
      for (const g of grades) {
        if (!Number.isInteger(g) || g < 2 || g > 5) {
          return sendJSON(res, 400, { error: `Некорректная оценка "${g}". Допустимы только целые числа от 2 до 5.` });
        }
      }

      const db = readDB();
      const nextId = db.students.length ? Math.max(...db.students.map((s) => s.id)) + 1 : 101;
      const newStudent = {
        id: nextId,
        name,
        group,
        grades,
        isHonors,
        scholarshipBonus: isHonors ? 3500 : 0
      };
      db.students.push(newStudent);
      writeDB(db);
      return sendJSON(res, 201, newStudent);
    }

    // POST /api/students/:id/grades
    if (req.method === "POST" && /^\/api\/students\/\d+\/grades$/.test(pathname)) {
      const id = Number(pathname.split("/")[3]);
      const body = await parseBody(req);
      const grade = Number(body.grade);

      if (!Number.isInteger(grade) || grade < 2 || grade > 5) {
        return sendJSON(res, 400, { error: `Оценка "${body.grade}" недопустима. Нужна целая оценка от 2 до 5.` });
      }

      const db = readDB();
      const student = db.students.find((s) => s.id === id);
      if (!student) {
        return sendJSON(res, 404, { error: `Студент с ID #${id} не найден.` });
      }

      student.grades.push(grade);
      writeDB(db);
      return sendJSON(res, 200, student);
    }

    // DELETE /api/students/:id
    if (req.method === "DELETE" && pathname.startsWith("/api/students/")) {
      const id = Number(pathname.split("/").pop());
      const db = readDB();
      const prevLen = db.students.length;
      db.students = db.students.filter((s) => s.id !== id);
      if (db.students.length === prevLen) {
        return sendJSON(res, 404, { error: `Студент с ID #${id} не найден.` });
      }
      writeDB(db);
      return sendJSON(res, 200, { deletedId: id });
    }
  } catch (err) {
    return sendJSON(res, 500, { error: err.message || "Внутренняя ошибка сервера" });
  }

  let filePath = pathname === "/" ? "/index.html" : pathname;
  const safePath = path.normalize(filePath).replace(/^(\.\.[\/\\])+/, "");
  const fullPath = path.join(PUBLIC_DIR, safePath);

  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    fs.createReadStream(fullPath).pipe(res);
  } else {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 — Страница не найдена");
  }
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`  CampusHub v2 (Задания 1, 2, 3, 4, 5 и 27) запущен!`);
  console.log(`  Откройте в браузере: http://localhost:${PORT}`);
  console.log(`======================================================\n`);
});
