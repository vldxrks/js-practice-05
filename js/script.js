// ==========================================
// Практична робота 5 - Варіант 1 (User Management System)
// ==========================================

/**
 * Клас User для створення об'єктів користувачів
 */
class User {
    /**
     * @param {Object} data - Дані користувача
     * @param {string} data.name - Ім'я
     * @param {string} data.email - Електронна пошта
     * @param {string} [data.role='user'] - Роль ('user', 'admin', тощо)
     */
    constructor({ name, email, role = 'user' }) {
        if (!this.validateEmail(email)) {
            throw new Error(`Некоректний email: ${email}`);
        }
        
        // Використання this для прив'язки властивостей до екземпляра
        this.id = '_' + Math.random().toString(36).substr(2, 9); // Генерація унікального ID
        this.name = name;
        this.email = email;
        this.role = role;
        this.createdAt = new Date();
    }

    /**
     * Валідація електронної пошти за допомогою регулярного виразу
     * @param {string} email 
     * @returns {boolean}
     */
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    }

    /**
     * Отримання інформації про користувача у вигляді відформатованого рядка
     * @returns {string}
     */
    getInfo() {
        return `Користувач: ${this.name} (${this.email}), Роль: ${this.role}`;
    }

    /**
     * Оновлення профілю користувача з використанням деструктуризації
     * @param {Object} newData - Нові дані для оновлення
     */
    updateProfile(newData) {
        // Деструктуризація для вилучення лише дозволених полів
        const { name, email, role } = newData;
        
        if (name) this.name = name;
        if (role) this.role = role;
        if (email) {
            if (this.validateEmail(email)) {
                this.email = email;
            } else {
                console.error(`Помилка оновлення: некоректний email ${email}`);
            }
        }
    }

    /**
     * Перевірка чи є користувач адміністратором
     * @returns {boolean}
     */
    isAdmin() {
        return this.role === 'admin';
    }
}

/**
 * Клас UserManager для управління колекцією користувачів
 */
class UserManager {
    constructor() {
        this.users = [];
    }

    /**
     * Створення нового користувача та додавання до системи
     * @param {Object} data 
     * @returns {User} Створений об'єкт користувача
     */
    createUser(data) {
        try {
            const newUser = new User(data);
            this.users.push(newUser);
            return newUser;
        } catch (error) {
            console.error(error.message);
            return null;
        }
    }

    /**
     * Отримання користувача за ID
     * @param {string} id 
     * @returns {User|undefined}
     */
    getUser(id) {
        return this.users.find(user => user.id === id);
    }

    /**
     * Оновлення даних користувача за ID
     * @param {string} id 
     * @param {Object} data 
     * @returns {boolean} Успішність операції
     */
    updateUser(id, data) {
        const user = this.getUser(id);
        if (user) {
            user.updateProfile(data);
            return true;
        }
        return false;
    }

    /**
     * Видалення користувача за ID
     * @param {string} id 
     * @returns {boolean} Успішність операції
     */
    deleteUser(id) {
        const initialLength = this.users.length;
        this.users = this.users.filter(user => user.id !== id);
        return this.users.length !== initialLength; // true, якщо масив зменшився
    }

    /**
     * Отримання масиву всіх користувачів
     * @returns {User[]}
     */
    getAllUsers() {
        return [...this.users]; // Повертаємо копію масиву для безпеки
    }

    /**
     * Фільтрація користувачів за роллю
     * @param {string} role 
     * @returns {User[]}
     */
    getUsersByRole(role) {
        return this.users.filter(user => user.role === role);
    }
}

// ==========================================
// UNIT TESTS (Виведення в консоль)
// ==========================================
console.log("%c=== ЗАПУСК UNIT ТЕСТІВ (User Management System) ===", "color: #d35400; font-weight: bold; font-size: 14px;");

const runTest = (testName, condition) => {
    if (condition) console.log(`✅ ${testName} - PASSED`);
    else console.error(`❌ ${testName} - FAILED`);
};

const manager = new UserManager();

console.log("\n--- Тестування User Object ---");
const testUser = manager.createUser({ name: "Іван", email: "ivan@test.com", role: "admin" });
runTest("Користувач створений успішно", testUser !== null);
runTest("getInfo() працює коректно", testUser.getInfo().includes("Іван"));
runTest("isAdmin() повертає true для admin", testUser.isAdmin() === true);

const invalidUser = manager.createUser({ name: "Помилка", email: "bad-email" });
runTest("Валідація email блокує некоректні дані", invalidUser === null);

console.log("\n--- Тестування UserManager ---");
manager.createUser({ name: "Олена", email: "olena@test.com" }); // role 'user' за замовчуванням
manager.createUser({ name: "Петро", email: "petro@test.com", role: "user" });

runTest("getAllUsers() повертає правильну кількість", manager.getAllUsers().length === 3);

const usersList = manager.getAllUsers();
const idToUpdate = usersList[1].id; // Беремо ID Олени

manager.updateUser(idToUpdate, { name: "Олена Оновлена", role: "manager" });
const updatedUser = manager.getUser(idToUpdate);
runTest("updateUser() змінює дані (деструктуризація)", updatedUser.name === "Олена Оновлена" && updatedUser.role === "manager");

const regularUsers = manager.getUsersByRole("user");
runTest("getUsersByRole() фільтрує правильно", regularUsers.length === 1 && regularUsers[0].name === "Петро");

const idToDelete = usersList[2].id; // Беремо ID Петра
manager.deleteUser(idToDelete);
runTest("deleteUser() видаляє користувача", manager.getUser(idToDelete) === undefined);
runTest("getAllUsers() після видалення", manager.getAllUsers().length === 2);