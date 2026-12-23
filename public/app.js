/**
 * CampusHub v2 — Единое веб-приложение, объединяющее все 6 заданий:
 * - Задание №1: Стрелочные функции + map(), filter(), find(), reduce(), sort()
 * - Задание №2: Класс Student (id, name, group, grades, конструктор, this, addGrade(2..5), getAverageGrade, getInfo, isExcellent)
 * - Задание №3: Класс BankAccount (приватный #balance, deposit, withdraw, getBalance, история операций)
 * - Задание №4: Наследование и полиморфизм (Character -> Warrior, Mage, Archer)
 * - Задание №5: Асинхронный JavaScript (Promise, setTimeout, async/await, try/catch)
 * - Задание №27: Полноценное клиент-серверное веб-приложение (HTML/CSS/JS, 3+ класса, наследование, приватные поля, CRUD, поиск)
 */

// =========================================================================
// ЗАДАНИЕ №1 + ЗАДАНИЕ №27: Базовый класс CatalogItem и наследник Product
// =========================================================================
class CatalogItem {
  #id;

  constructor(id, name, price) {
    this.#id = Number(id);
    this.name = name;
    this.price = Number(price);
  }

  get id() {
    return this.#id;
  }

  getSummary() {
    return `#${this.#id} ${this.name} — ${this.price.toLocaleString("ru-RU")} ₽`;
  }
}

class Product extends CatalogItem {
  #quantity;

  constructor(id, name, price, quantity, category) {
    super(id, name, price);
    this.#quantity = Number(quantity);
    this.category = category;
  }

  get quantity() {
    return this.#quantity;
  }

  set quantity(value) {
    if (Number.isInteger(value) && value >= 0) {
      this.#quantity = value;
    }
  }

  getTotalValue() {
    return this.price * this.#quantity;
  }
}

// =========================================================================
// ЗАДАНИЕ №2 + ЗАДАНИЕ №27: Класс Student и наследник HonorsStudent
// =========================================================================
class Student {
  #id;

  constructor(id, name, group, grades = []) {
    this.#id = Number(id);
    this.name = name;
    this.group = group;
    this.grades = [];
    grades.forEach((g) => this.addGrade(g));
  }

  get id() {
    return this.#id;
  }

  addGrade(grade) {
    const numericGrade = Number(grade);
    if (!Number.isInteger(numericGrade) || numericGrade < 2 || numericGrade > 5) {
      throw new Error(`Некорректная оценка "${grade}". Оценка должна быть целым числом от 2 до 5.`);
    }
    this.grades.push(numericGrade);
    return true;
  }

  getAverageGrade() {
    if (this.grades.length === 0) return 0;
    const sum = this.grades.reduce((acc, grade) => acc + grade, 0);
    return Number((sum / this.grades.length).toFixed(2));
  }

  getInfo() {
    const avg = this.getAverageGrade().toFixed(2);
    const gradesStr = this.grades.length ? this.grades.join(", ") : "нет оценок";
    return `[ID: ${this.#id}] ${this.name} | Группа: ${this.group} | Оценки: ${gradesStr} | Ср. балл: ${avg}`;
  }

  isExcellent() {
    return this.getAverageGrade() >= 4.5;
  }
}

class HonorsStudent extends Student {
  #scholarshipBonus;

  constructor(id, name, group, grades = [], scholarshipBonus = 3500) {
    super(id, name, group, grades);
    this.#scholarshipBonus = Number(scholarshipBonus) || 3500;
  }

  get scholarshipBonus() {
    return this.#scholarshipBonus;
  }

  getInfo() {
    return `${super.getInfo()} | Повышенная стипендия: +${this.#scholarshipBonus} ₽`;
  }
}

// =========================================================================
// ЗАДАНИЕ №3: Класс BankAccount (Студенческий кошелёк с приватным #balance)
// =========================================================================
class BankAccount {
  #balance;
  #history = [];

  constructor(ownerName, initialBalance = 10000) {
    this.ownerName = ownerName;
    this.#balance = Number(initialBalance);
    this.#record(`Открыт студенческий счёт. Начальный баланс: ${this.#balance.toLocaleString("ru-RU")} ₽`);
  }

  #record(entry) {
    const time = new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    this.#history.unshift(`[${time}] ${entry}`);
  }

  getBalance() {
    return this.#balance;
  }

  getHistory() {
    return [...this.#history];
  }

  deposit(amount, reason = "Пополнение счёта") {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      throw new Error("Сумма пополнения должна быть положительным числом.");
    }
    this.#balance += value;
    this.#record(`+${value.toLocaleString("ru-RU")} ₽ — ${reason} (Остаток: ${this.#balance.toLocaleString("ru-RU")} ₽)`);
    return this.#balance;
  }

  withdraw(amount, reason = "Списание средств") {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      throw new Error("Сумма списания должна быть положительным числом.");
    }
    if (value > this.#balance) {
      throw new Error(`Недостаточно средств на счёте (${this.#balance.toLocaleString("ru-RU")} ₽) для списания ${value.toLocaleString("ru-RU")} ₽.`);
    }
    this.#balance -= value;
    this.#record(`-${value.toLocaleString("ru-RU")} ₽ — ${reason} (Остаток: ${this.#balance.toLocaleString("ru-RU")} ₽)`);
    return this.#balance;
  }
}

// =========================================================================
// ЗАДАНИЕ №4: Наследование и полиморфизм (Character -> Warrior / Mage / Archer)
// =========================================================================
class Character {
  #hp;

  constructor(name, maxHp, attackPower) {
    this.name = name;
    this.maxHp = maxHp;
    this.#hp = maxHp;
    this.attackPower = attackPower;
  }

  get hp() {
    return this.#hp;
  }

  get roleName() {
    return "Базовый персонаж";
  }

  takeDamage(amount) {
    const dmg = Math.max(1, Math.round(amount));
    this.#hp = Math.max(0, this.#hp - dmg);
    return dmg;
  }

  heal(amount = 25) {
    this.#hp = Math.min(this.maxHp, this.#hp + amount);
    return this.#hp;
  }

  attack(target) {
    const dealt = target.takeDamage(this.attackPower);
    return `${this.name} атакует ${target.name} и наносит ${dealt} ед. урона.`;
  }
}

class Warrior extends Character {
  constructor(name) {
    super(name, 140, 24);
    this.armor = 6;
  }

  get roleName() {
    return "Воин (Warrior)";
  }

  takeDamage(amount) {
    const mitigated = Math.max(2, amount - this.armor);
    return super.takeDamage(mitigated);
  }

  attack(target) {
    const dealt = target.takeDamage(this.attackPower + 4);
    return `[Воин] ${this.name} наносит мощный удар щитом по ${target.name} (${dealt} урона с учётом брони цели).`;
  }
}

class Mage extends Character {
  constructor(name) {
    super(name, 95, 34);
    this.mana = 100;
  }

  get roleName() {
    return "Маг (Mage)";
  }

  attack(target) {
    if (this.mana >= 20) {
      this.mana -= 20;
      const dealt = target.takeDamage(this.attackPower + 8);
      return `[Маг] ${this.name} применяет «Огненный шар» против ${target.name} (${dealt} урона, мана: ${this.mana}).`;
    }
    this.mana += 15;
    const dealt = target.takeDamage(12);
    return `[Маг] ${this.name} восстанавливает ману (${this.mana}) и бьёт посохом (${dealt} урона).`;
  }
}

class Archer extends Character {
  constructor(name) {
    super(name, 110, 28);
  }

  get roleName() {
    return "Лучник (Archer)";
  }

  attack(target) {
    const isCrit = Math.random() < 0.35;
    const raw = isCrit ? this.attackPower * 1.5 : this.attackPower;
    const dealt = target.takeDamage(raw);
    return `[Лучник] ${this.name} выпускает стрелу в ${target.name} — ${isCrit ? "КРИТИЧЕСКИЙ УРОН " : ""}${dealt} ед.`;
  }
}

// =========================================================================
// ЗАДАНИЕ №5: Получение данных из API (fetch + async/await + обработка ошибок)
// =========================================================================
class ApiDataService {
  static API_URL = "https://jsonplaceholder.typicode.com/posts?_limit=4";

  static async fetchExternalPosts(shouldFail = false) {
    const endpoint = shouldFail
      ? "https://jsonplaceholder.typicode.com/invalid-endpoint-404"
      : ApiDataService.API_URL;

    try {
      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error(`Ошибка ответа API: статус ${response.status} (${endpoint})`);
      }
      const data = await response.json();
      return data.map((post) => ({
        id: post.id,
        subject: `Модуль #${post.userId} • Запись API #${post.id}`,
        task: post.title,
        deadline: post.body.slice(0, 95) + "...",
        status: "Получено из REST API"
      }));
    } catch (networkErr) {
      if (shouldFail) {
        throw new Error(`Ошибка получения данных из API: ${networkErr.message}`);
      }
      // Если внешний API недоступен из-за сети/прокси, используем локальный серверный API /api/data
      if (window.location.protocol.startsWith("http")) {
        const localRes = await fetch("/api/data");
        if (localRes.ok) {
          const localDb = await localRes.json();
          return (localDb.products || []).slice(0, 4).map((p) => ({
            id: p.id,
            subject: `Категория: ${p.category}`,
            task: p.name,
            deadline: `Цена: ${Number(p.price).toLocaleString("ru-RU")} ₽ • Остаток: ${p.quantity} шт.`,
            status: "Получено с локального API (/api/data)"
          }));
        }
      }
      throw new Error(`Не удалось получить данные из API: ${networkErr.message}`);
    }
  }
}

// =========================================================================
// Резервные данные для автономного режима (без Node.js)
// =========================================================================
const FALLBACK_DATA = {
  products: [
    { id: 1, name: "Курс «Frontend-разработка на JavaScript ES6+»", price: 14500, quantity: 8, category: "Курсы" },
    { id: 2, name: "Учебник «Алгоритмы и структуры данных»", price: 2400, quantity: 15, category: "Литература" },
    { id: 3, name: "Графический планшет Wacom для дизайна", price: 7900, quantity: 5, category: "Оборудование" },
    { id: 4, name: "Подписка на облачную IDE и AI-ассистент (1 год)", price: 4200, quantity: 20, category: "Подписки" },
    { id: 5, name: "Интенсив «ООП, паттерны и архитектура ПО»", price: 9800, quantity: 6, category: "Курсы" }
  ],
  students: [
    { id: 101, name: "Бойко Иван Александрович", group: "ИС-24", grades: [5, 5, 4, 5], isHonors: true, scholarshipBonus: 4000 },
    { id: 102, name: "Смирнова Анна Дмитриевна", group: "ИС-24", grades: [4, 4, 5, 4], isHonors: false, scholarshipBonus: 0 },
    { id: 103, name: "Кузнецов Максим Олегович", group: "ИС-24", grades: [5, 5, 5, 5], isHonors: true, scholarshipBonus: 4500 },
    { id: 104, name: "Волкова Елена Сергеевна", group: "ПИ-23", grades: [3, 4, 4, 3], isHonors: false, scholarshipBonus: 0 }
  ]
};

// =========================================================================
// Управляющий класс платформы CampusPlatform (Задание №27)
// =========================================================================
class CampusPlatform {
  #products = [];
  #students = [];
  #wallets = new Map();
  #fighters = [];
  #isServerMode = false;

  constructor() {
    this.#fighters = [
      new Warrior("Артур (ИС-24)"),
      new Mage("Мерлин (ИС-24)"),
      new Archer("Робин (ПИ-23)")
    ];
  }

  get isServerMode() {
    return this.#isServerMode;
  }

  get products() {
    return [...this.#products];
  }

  get students() {
    return [...this.#students];
  }

  get fighters() {
    return [...this.#fighters];
  }

  getWalletForStudent(studentId) {
    const numId = Number(studentId);
    const student = this.findStudentById(numId);
    if (!student) return null;
    if (!this.#wallets.has(numId)) {
      const startBalance = student instanceof HonorsStudent ? 15000 + student.scholarshipBonus : 12000;
      this.#wallets.set(numId, new BankAccount(student.name, startBalance));
    }
    return this.#wallets.get(numId);
  }

  #hydrate(raw) {
    this.#products = (raw.products || []).map(
      (p) => new Product(p.id, p.name, p.price, p.quantity, p.category)
    );
    this.#students = (raw.students || []).map((s) =>
      s.isHonors
        ? new HonorsStudent(s.id, s.name, s.group, s.grades, s.scholarshipBonus || 3500)
        : new Student(s.id, s.name, s.group, s.grades)
    );
    this.#students.forEach((s) => this.getWalletForStudent(s.id));
  }

  async loadData(simulateFailure = false) {
    const isHttp = window.location.protocol.startsWith("http");

    if (isHttp) {
      const url = simulateFailure ? "/api/data?fail=1" : "/api/data";
      const response = await fetch(url);
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || `Ошибка сервера: ${response.status}`);
      }
      this.#isServerMode = true;
      this.#hydrate(payload);
      return;
    }

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (simulateFailure) {
          reject(new Error("Ошибка соединения с сервером CampusHub (код 503). Повторите попытку."));
          return;
        }
        this.#isServerMode = false;
        if (this.#products.length === 0 && this.#students.length === 0) {
          this.#hydrate(FALLBACK_DATA);
        }
        resolve();
      }, 300);
    });
  }

  // --- Стрелочные функции (Задание №1) ---
  getProductNames = () => this.#products.map((item) => item.name);

  getExpensiveProducts = () => this.#products.filter((item) => item.price > 5000);

  findProductById = (id) => this.#products.find((item) => item.id === Number(id));

  getTotalInventoryValue = () =>
    this.#products.reduce((total, item) => total + item.price * item.quantity, 0);

  getSortedProductsByPrice = (items = this.#products, ascending = true) =>
    [...items].sort((a, b) => (ascending ? a.price - b.price : b.price - a.price));

  // --- CRUD операции ---
  async addProduct(name, price, quantity, category) {
    if (this.#isServerMode) {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, price, quantity, category })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Не удалось добавить товар");
      this.#products.push(new Product(data.id, data.name, data.price, data.quantity, data.category));
      return;
    }
    const nextId = this.#products.length ? Math.max(...this.#products.map((p) => p.id)) + 1 : 1;
    this.#products.push(new Product(nextId, name, price, quantity, category));
  }

  async removeProduct(id) {
    const numId = Number(id);
    if (this.#isServerMode) {
      const res = await fetch(`/api/products/${numId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Ошибка при удалении товара");
      }
    }
    this.#products = this.#products.filter((p) => p.id !== numId);
  }

  async addStudent(name, group, grades, isHonors) {
    const tempStudent = isHonors
      ? new HonorsStudent(0, name, group, grades)
      : new Student(0, name, group, grades);

    if (this.#isServerMode) {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, group, grades: tempStudent.grades, isHonors })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Не удалось добавить студента");
      const created = data.isHonors
        ? new HonorsStudent(data.id, data.name, data.group, data.grades, data.scholarshipBonus)
        : new Student(data.id, data.name, data.group, data.grades);
      this.#students.push(created);
      this.getWalletForStudent(created.id);
      return;
    }

    const nextId = this.#students.length ? Math.max(...this.#students.map((s) => s.id)) + 1 : 101;
    const localStudent = isHonors
      ? new HonorsStudent(nextId, name, group, tempStudent.grades)
      : new Student(nextId, name, group, tempStudent.grades);
    this.#students.push(localStudent);
    this.getWalletForStudent(localStudent.id);
  }

  async addGradeToStudent(studentId, grade) {
    const numId = Number(studentId);
    const student = this.findStudentById(numId);
    if (!student) throw new Error("Студент не найден");
    student.addGrade(grade);

    if (this.#isServerMode) {
      const res = await fetch(`/api/students/${numId}/grades`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grade: Number(grade) })
      });
      const data = await res.json();
      if (!res.ok) {
        student.grades.pop();
        throw new Error(data.error || "Ошибка сохранения оценки");
      }
    }
  }

  async removeStudent(id) {
    const numId = Number(id);
    if (this.#isServerMode) {
      const res = await fetch(`/api/students/${numId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Ошибка при удалении студента");
      }
    }
    this.#students = this.#students.filter((s) => s.id !== numId);
    this.#wallets.delete(numId);
  }

  findStudentById = (id) => this.#students.find((s) => s.id === Number(id));
}

// =========================================================================
// Инициализация UI и DOM
// =========================================================================
const platform = new CampusPlatform();

const uiState = {
  productSearch: "",
  onlyExpensive: false,
  sortOrder: "none",
  studentSearch: "",
  onlyExcellent: false,
  selectedWalletStudentId: null,
  arenaLogs: ["Полигон готов. Выберите атакующего и цель, затем нажмите «Нанести удар»."]
};

const el = {
  statusBadge: document.getElementById("statusBadge"),
  errorBanner: document.getElementById("errorBanner"),
  errorText: document.getElementById("errorText"),
  closeErrorBtn: document.getElementById("closeErrorBtn"),
  reloadBtn: document.getElementById("reloadBtn"),
  simulateErrorBtn: document.getElementById("simulateErrorBtn"),

  metricTotalItems: document.getElementById("metricTotalItems"),
  metricTotalStockValue: document.getElementById("metricTotalStockValue"),
  metricExpensiveCount: document.getElementById("metricExpensiveCount"),
  productSearchInput: document.getElementById("productSearchInput"),
  findByIdInput: document.getElementById("findByIdInput"),
  findByIdBtn: document.getElementById("findByIdBtn"),
  filterExpensiveCheck: document.getElementById("filterExpensiveCheck"),
  sortPriceBtn: document.getElementById("sortPriceBtn"),
  foundProductHighlight: document.getElementById("foundProductHighlight"),
  productsTableBody: document.getElementById("productsTableBody"),
  addProductForm: document.getElementById("addProductForm"),

  metricTotalStudents: document.getElementById("metricTotalStudents"),
  metricExcellentCount: document.getElementById("metricExcellentCount"),
  metricGroupAvg: document.getElementById("metricGroupAvg"),
  studentSearchInput: document.getElementById("studentSearchInput"),
  onlyExcellentCheck: document.getElementById("onlyExcellentCheck"),
  studentsGrid: document.getElementById("studentsGrid"),
  addStudentForm: document.getElementById("addStudentForm"),

  // Задание 3 (Кошелёк)
  walletOwnerName: document.getElementById("walletOwnerName"),
  walletBalanceValue: document.getElementById("walletBalanceValue"),
  walletStudentSelect: document.getElementById("walletStudentSelect"),
  depositAmountInput: document.getElementById("depositAmountInput"),
  depositBtn: document.getElementById("depositBtn"),
  buyCourseSelect: document.getElementById("buyCourseSelect"),
  withdrawCourseBtn: document.getElementById("withdrawCourseBtn"),
  withdrawCustomInput: document.getElementById("withdrawCustomInput"),
  withdrawCustomBtn: document.getElementById("withdrawCustomBtn"),
  walletHistoryList: document.getElementById("walletHistoryList"),

  // Задание 4 (Персонажи)
  arenaFightersGrid: document.getElementById("arenaFightersGrid"),
  attackerSelect: document.getElementById("attackerSelect"),
  defenderSelect: document.getElementById("defenderSelect"),
  arenaAttackBtn: document.getElementById("arenaAttackBtn"),
  arenaHealBtn: document.getElementById("arenaHealBtn"),
  arenaLogOutput: document.getElementById("arenaLogOutput"),

  // Задание 5 (Асинхронное расписание)
  runAsyncPipelineBtn: document.getElementById("runAsyncPipelineBtn"),
  runAsyncErrorBtn: document.getElementById("runAsyncErrorBtn"),
  asyncStageBadge: document.getElementById("asyncStageBadge"),
  scheduleCardsContainer: document.getElementById("scheduleCardsContainer"),

  // Аналитика
  mappedNamesList: document.getElementById("mappedNamesList"),
  demoLogOutput: document.getElementById("demoLogOutput")
};

const showError = (message) => {
  el.errorText.textContent = message;
  el.errorBanner.classList.remove("hidden");
};

const hideError = () => {
  el.errorBanner.classList.add("hidden");
};

const setStatus = (state, text) => {
  el.statusBadge.className = `status-badge status-${state}`;
  el.statusBadge.textContent = text;
};

const renderProducts = () => {
  let list = uiState.onlyExpensive
    ? platform.getExpensiveProducts()
    : platform.products;

  if (uiState.productSearch.trim()) {
    const q = uiState.productSearch.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        String(p.id) === q
    );
  }

  if (uiState.sortOrder === "asc") {
    list = platform.getSortedProductsByPrice(list, true);
  } else if (uiState.sortOrder === "desc") {
    list = platform.getSortedProductsByPrice(list, false);
  }

  el.productsTableBody.innerHTML = list.length
    ? list
        .map(
          (item) => `
        <tr>
          <td>#${item.id}</td>
          <td>
            <strong>${item.name}</strong>
            ${item.price > 5000 ? '<span class="badge-expensive">&gt; 5 000 ₽</span>' : ""}
          </td>
          <td>${item.category}</td>
          <td>${item.price.toLocaleString("ru-RU")} ₽</td>
          <td>${item.quantity} шт.</td>
          <td><strong>${item.getTotalValue().toLocaleString("ru-RU")} ₽</strong></td>
          <td>
            <button type="button" class="btn btn-danger-outline btn-sm" data-remove-product="${item.id}">Удалить</button>
          </td>
        </tr>
      `
        )
        .join("")
    : `<tr><td colspan="7" style="text-align:center;color:#9aa3b8;">Позиции не найдены</td></tr>`;

  el.metricTotalItems.textContent = platform.products.length;
  el.metricTotalStockValue.textContent = `${platform.getTotalInventoryValue().toLocaleString("ru-RU")} ₽`;
  el.metricExpensiveCount.textContent = platform.getExpensiveProducts().length;
};

const renderStudents = () => {
  let list = platform.students;

  if (uiState.onlyExcellent) {
    list = list.filter((s) => s.isExcellent());
  }

  if (uiState.studentSearch.trim()) {
    const q = uiState.studentSearch.trim().toLowerCase();
    list = list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.group.toLowerCase().includes(q) ||
        String(s.id) === q
    );
  }

  el.studentsGrid.innerHTML = list.length
    ? list
        .map((s) => {
          const excellent = s.isExcellent();
          const isHonors = s instanceof HonorsStudent;
          return `
          <article class="student-card">
            <div class="student-header">
              <div>
                <h3>${s.name}</h3>
                <div class="student-meta">ID: #${s.id} • Группа: <strong>${s.group}</strong></div>
              </div>
              <span class="${excellent ? "tag-excellent" : "tag-regular"}">
                ${excellent ? "Отличник ★" : "Обычный"}
              </span>
            </div>

            <div class="student-meta">
              Средний балл: <strong>${s.getAverageGrade().toFixed(2)}</strong>
              ${isHonors ? ` • Стипендия: +${s.scholarshipBonus} ₽` : ""}
            </div>

            <div class="grades-row">
              ${
                s.grades.length
                  ? s.grades.map((g) => `<span class="grade-chip">${g}</span>`).join("")
                  : '<span class="student-meta">Оценок пока нет</span>'
              }
            </div>

            <div class="grade-controls">
              <select id="gradeSelect-${s.id}" aria-label="Новая оценка">
                <option value="5">5</option>
                <option value="4">4</option>
                <option value="3">3</option>
                <option value="2">2</option>
              </select>
              <button type="button" class="btn btn-primary btn-sm" data-add-grade="${s.id}">+ Оценка</button>
              <button type="button" class="btn btn-danger-outline btn-sm" style="margin-left:auto;color:#dc2626;" data-remove-student="${s.id}">Удалить</button>
            </div>
          </article>
        `;
        })
        .join("")
    : `<div class="card">Студенты не найдены</div>`;

  const allStudents = platform.students;
  const excellentCount = allStudents.filter((s) => s.isExcellent()).length;
  const avgAll = allStudents.length
    ? allStudents.reduce((acc, s) => acc + s.getAverageGrade(), 0) / allStudents.length
    : 0;

  el.metricTotalStudents.textContent = allStudents.length;
  el.metricExcellentCount.textContent = excellentCount;
  el.metricGroupAvg.textContent = avgAll.toFixed(2);
};

// Рендер Задания №3 (BankAccount)
const renderWallet = () => {
  const students = platform.students;
  if (!students.length) {
    el.walletOwnerName.textContent = "Нет студентов";
    el.walletBalanceValue.textContent = "0 ₽";
    el.walletHistoryList.innerHTML = "";
    return;
  }

  if (!uiState.selectedWalletStudentId || !platform.findStudentById(uiState.selectedWalletStudentId)) {
    uiState.selectedWalletStudentId = students[0].id;
  }

  el.walletStudentSelect.innerHTML = students
    .map(
      (s) =>
        `<option value="${s.id}" ${s.id === uiState.selectedWalletStudentId ? "selected" : ""}>${s.name} (${s.group})</option>`
    )
    .join("");

  el.buyCourseSelect.innerHTML = platform.products
    .map((p) => `<option value="${p.id}">${p.name} — ${p.price.toLocaleString("ru-RU")} ₽</option>`)
    .join("");

  const wallet = platform.getWalletForStudent(uiState.selectedWalletStudentId);
  if (wallet) {
    el.walletOwnerName.textContent = wallet.ownerName;
    el.walletBalanceValue.textContent = `${wallet.getBalance().toLocaleString("ru-RU")} ₽`;
    el.walletHistoryList.innerHTML = wallet
      .getHistory()
      .map((line) => `<li>${line}</li>`)
      .join("");
  }
};

// Рендер Задания №4 (Иерархия персонажей)
const renderArena = () => {
  const fighters = platform.fighters;

  el.arenaFightersGrid.innerHTML = fighters
    .map((f) => {
      const pct = Math.round((f.hp / f.maxHp) * 100);
      return `
        <div class="fighter-card">
          <h4>${f.name}</h4>
          <div class="fighter-role">${f.roleName}</div>
          <div class="hp-bar-bg">
            <div class="hp-bar-fill" style="width: ${pct}%; background: ${pct > 35 ? "#10b981" : "#ef4444"};"></div>
          </div>
          <div class="schedule-meta">HP: <strong>${f.hp} / ${f.maxHp}</strong> • Атака: <strong>${f.attackPower}</strong></div>
        </div>
      `;
    })
    .join("");

  const prevAttacker = el.attackerSelect.value || "0";
  const prevDefender = el.defenderSelect.value || "1";

  el.attackerSelect.innerHTML = fighters
    .map((f, idx) => `<option value="${idx}" ${String(idx) === prevAttacker ? "selected" : ""}>${f.name}</option>`)
    .join("");

  el.defenderSelect.innerHTML = fighters
    .map((f, idx) => `<option value="${idx}" ${String(idx) === prevDefender ? "selected" : ""}>${f.name}</option>`)
    .join("");

  el.arenaLogOutput.textContent = uiState.arenaLogs.join("\n");
};

// Запуск и рендер Задания №5 (Получение данных из API через async/await)
const runAsyncSchedulePipeline = async (simulateReject = false) => {
  hideError();
  el.asyncStageBadge.className = "status-badge status-loading";
  el.asyncStageBadge.textContent = "Выполняется fetch() к API...";

  try {
    const items = await ApiDataService.fetchExternalPosts(simulateReject);
    const syncedAt = new Date().toLocaleTimeString("ru-RU");
    el.asyncStageBadge.className = "status-badge status-ready";
    el.asyncStageBadge.textContent = `Данные получены в ${syncedAt}`;

    el.scheduleCardsContainer.innerHTML = items
      .map(
        (item) => `
        <div class="schedule-item">
          <div class="card-tag">${item.status}</div>
          <h4>${item.subject}</h4>
          <p class="schedule-meta" style="margin-bottom:6px;"><strong>${item.task}</strong></p>
          <div class="schedule-meta">${item.deadline}</div>
        </div>
      `
      )
      .join("");
  } catch (err) {
    el.asyncStageBadge.className = "status-badge status-error";
    el.asyncStageBadge.textContent = "Ошибка запроса к API";
    showError(err.message);
  }
};

const renderAnalyticsAndDemo = () => {
  const names = platform.getProductNames();
  el.mappedNamesList.innerHTML = names.map((name) => `<li>${name}</li>`).join("");

  const logs = [];
  logs.push("=== ЗАДАНИЕ №1: СТРЕЛОЧНЫЕ ФУНКЦИИ И МАССИВЫ ===");
  logs.push(`1. map() названия: [${names.join(", ")}]`);
  logs.push(
    `2. filter() дороже 5000 ₽: ${platform
      .getExpensiveProducts()
      .map((p) => `${p.name} (${p.price} ₽)`)
      .join("; ")}`
  );
  const found1 = platform.findProductById(1);
  logs.push(`3. find() по ID=1: ${found1 ? found1.getSummary() : "не найден"}`);
  logs.push(`4. reduce() общая стоимость: ${platform.getTotalInventoryValue().toLocaleString("ru-RU")} ₽`);
  logs.push(
    `5. sort() по возрастанию: ${platform
      .getSortedProductsByPrice(platform.products, true)
      .map((p) => `${p.name} (${p.price} ₽)`)
      .join(" -> ")}`
  );

  logs.push("");
  logs.push("=== ЗАДАНИЕ №2: КЛАСС STUDENT ===");
  platform.students.forEach((student) => {
    logs.push(`${student.getInfo()} | isExcellent(): ${student.isExcellent()}`);
  });

  logs.push("");
  logs.push("=== ЗАДАНИЕ №3: КЛАСС BANKACCOUNT (ИНКАПСУЛЯЦИЯ #balance) ===");
  const sampleWallet = platform.getWalletForStudent(platform.students[0]?.id);
  if (sampleWallet) {
    logs.push(`Владелец: ${sampleWallet.ownerName} | Текущий баланс: ${sampleWallet.getBalance().toLocaleString("ru-RU")} ₽`);
  }

  logs.push("");
  logs.push("=== ЗАДАНИЕ №4: НАСЛЕДОВАНИЕ ПЕРСОНАЖЕЙ (CHARACTER) ===");
  platform.fighters.forEach((f) => {
    logs.push(`${f.name} — ${f.roleName} | HP: ${f.hp}/${f.maxHp} | Атака: ${f.attackPower}`);
  });

  logs.push("");
  logs.push("=== ЗАДАНИЕ №5 И №27: АСИНХРОННОСТЬ И FULL-STACK ===");
  logs.push(`Режим работы: ${platform.isServerMode ? "Node.js REST API + JSON БД" : "Локальный автономный режим"}`);

  el.demoLogOutput.textContent = logs.join("\n");
};

const renderAll = () => {
  renderProducts();
  renderStudents();
  renderWallet();
  renderArena();
  renderAnalyticsAndDemo();
};

const initApp = async (simulateFailure = false) => {
  hideError();
  setStatus("loading", "Синхронизация...");
  try {
    await platform.loadData(simulateFailure);
    setStatus(
      "ready",
      platform.isServerMode ? "API сервер подключён (БД JSON)" : "Автономный режим (локально)"
    );
    renderAll();
    await runAsyncSchedulePipeline(false);
  } catch (err) {
    setStatus("error", "Ошибка соединения");
    showError(err.message);
  }
};

// Переключение вкладок
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    const targetPanel = document.getElementById(`tab-${btn.dataset.tab}`);
    if (targetPanel) targetPanel.classList.add("active");
  });
});

// Обработчики вкладки «Маркетплейс» (Задание 1)
el.productSearchInput.addEventListener("input", (e) => {
  uiState.productSearch = e.target.value;
  renderProducts();
});

el.filterExpensiveCheck.addEventListener("change", (e) => {
  uiState.onlyExpensive = e.target.checked;
  renderProducts();
});

el.sortPriceBtn.addEventListener("click", () => {
  if (uiState.sortOrder === "none" || uiState.sortOrder === "desc") {
    uiState.sortOrder = "asc";
    el.sortPriceBtn.textContent = "Сортировать по цене ↑ (вкл)";
  } else {
    uiState.sortOrder = "desc";
    el.sortPriceBtn.textContent = "Сортировать по цене ↓ (вкл)";
  }
  renderProducts();
});

el.findByIdBtn.addEventListener("click", () => {
  const idVal = Number(el.findByIdInput.value);
  if (!idVal) {
    el.foundProductHighlight.classList.add("hidden");
    return;
  }
  const found = platform.findProductById(idVal);
  el.foundProductHighlight.classList.remove("hidden");
  el.foundProductHighlight.innerHTML = found
    ? `Результат <code>find(${idVal})</code>: <strong>${found.name}</strong> — категория «${found.category}», цена <strong>${found.price.toLocaleString("ru-RU")} ₽</strong>, на складе ${found.quantity} шт.`
    : `Результат <code>find(${idVal})</code>: товар с ID #${idVal} не найден.`;
});

el.addProductForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const name = document.getElementById("prodName").value.trim();
    const category = document.getElementById("prodCategory").value;
    const price = Number(document.getElementById("prodPrice").value);
    const qty = Number(document.getElementById("prodQty").value);

    if (!name || price <= 0 || qty <= 0) {
      throw new Error("Заполните корректно название, цену и количество товара.");
    }

    await platform.addProduct(name, price, qty, category);
    el.addProductForm.reset();
    hideError();
    renderAll();
  } catch (err) {
    showError(err.message);
  }
});

el.productsTableBody.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-remove-product]");
  if (btn) {
    try {
      await platform.removeProduct(btn.dataset.removeProduct);
      renderAll();
    } catch (err) {
      showError(err.message);
    }
  }
});

// Обработчики вкладки «Студенты» (Задание 2)
el.studentSearchInput.addEventListener("input", (e) => {
  uiState.studentSearch = e.target.value;
  renderStudents();
});

el.onlyExcellentCheck.addEventListener("change", (e) => {
  uiState.onlyExcellent = e.target.checked;
  renderStudents();
});

el.addStudentForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const name = document.getElementById("studName").value.trim();
    const group = document.getElementById("studGroup").value.trim();
    const rawGradesStr = document.getElementById("studGrades").value.trim();
    const isHonors = document.getElementById("studIsHonors").checked;

    const grades = rawGradesStr
      ? rawGradesStr.split(",").map((item) => Number(item.trim()))
      : [];

    await platform.addStudent(name, group, grades, isHonors);
    el.addStudentForm.reset();
    hideError();
    renderAll();
  } catch (err) {
    showError(err.message);
  }
});

el.studentsGrid.addEventListener("click", async (e) => {
  const addBtn = e.target.closest("[data-add-grade]");
  if (addBtn) {
    try {
      const id = addBtn.dataset.addGrade;
      const selectEl = document.getElementById(`gradeSelect-${id}`);
      if (selectEl) {
        await platform.addGradeToStudent(id, Number(selectEl.value));
        hideError();
        renderAll();
      }
    } catch (err) {
      showError(err.message);
    }
    return;
  }

  const removeBtn = e.target.closest("[data-remove-student]");
  if (removeBtn) {
    try {
      await platform.removeStudent(removeBtn.dataset.removeStudent);
      renderAll();
    } catch (err) {
      showError(err.message);
    }
  }
});

// Обработчики Задания №3 (BankAccount)
el.walletStudentSelect.addEventListener("change", (e) => {
  uiState.selectedWalletStudentId = Number(e.target.value);
  renderWallet();
});

el.depositBtn.addEventListener("click", () => {
  try {
    const wallet = platform.getWalletForStudent(uiState.selectedWalletStudentId);
    if (!wallet) return;
    wallet.deposit(Number(el.depositAmountInput.value), "Пополнение студенческого счёта");
    hideError();
    renderWallet();
    renderAnalyticsAndDemo();
  } catch (err) {
    showError(err.message);
  }
});

el.withdrawCourseBtn.addEventListener("click", () => {
  try {
    const wallet = platform.getWalletForStudent(uiState.selectedWalletStudentId);
    const course = platform.findProductById(Number(el.buyCourseSelect.value));
    if (!wallet || !course) return;
    wallet.withdraw(course.price, `Оплата: ${course.name}`);
    hideError();
    renderWallet();
    renderAnalyticsAndDemo();
  } catch (err) {
    showError(err.message);
  }
});

el.withdrawCustomBtn.addEventListener("click", () => {
  try {
    const wallet = platform.getWalletForStudent(uiState.selectedWalletStudentId);
    if (!wallet) return;
    wallet.withdraw(Number(el.withdrawCustomInput.value), "Оплата учебных материалов");
    el.withdrawCustomInput.value = "";
    hideError();
    renderWallet();
    renderAnalyticsAndDemo();
  } catch (err) {
    showError(err.message);
  }
});

// Обработчики Задания №4 (Персонажи)
el.arenaAttackBtn.addEventListener("click", () => {
  const fighters = platform.fighters;
  const aIdx = Number(el.attackerSelect.value);
  const dIdx = Number(el.defenderSelect.value);

  if (aIdx === dIdx) {
    showError("Выберите разных персонажей для атаки и защиты.");
    return;
  }

  hideError();
  const attacker = fighters[aIdx];
  const defender = fighters[dIdx];
  const msg = attacker.attack(defender);
  uiState.arenaLogs.unshift(`${msg} (Осталось HP у ${defender.name}: ${defender.hp})`);
  renderArena();
  renderAnalyticsAndDemo();
});

el.arenaHealBtn.addEventListener("click", () => {
  platform.fighters.forEach((f) => f.heal(30));
  uiState.arenaLogs.unshift("Все участники полигона восстановили +30 HP.");
  hideError();
  renderArena();
  renderAnalyticsAndDemo();
});

// Обработчики Задания №5 (Асинхронное расписание)
el.runAsyncPipelineBtn.addEventListener("click", () => runAsyncSchedulePipeline(false));
el.runAsyncErrorBtn.addEventListener("click", () => runAsyncSchedulePipeline(true));

// Общие кнопки
el.reloadBtn.addEventListener("click", () => initApp(false));
el.simulateErrorBtn.addEventListener("click", () => initApp(true));
el.closeErrorBtn.addEventListener("click", hideError);

initApp(false);
