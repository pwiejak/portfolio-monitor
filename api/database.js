const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '../portfolio.db');
let db;

// Initialize database and create tables
function initialize() {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    console.log('Connected to SQLite database');
    createTables();
}

function createTables() {
    db.exec(`
        CREATE TABLE IF NOT EXISTS portfolio (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            symbol TEXT NOT NULL,
            exchange TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(symbol, exchange)
        )
    `);

    db.exec(`
        CREATE TABLE IF NOT EXISTS price_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            symbol TEXT NOT NULL,
            exchange TEXT NOT NULL,
            price REAL NOT NULL,
            change_amount REAL,
            change_percent REAL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    db.exec(`
        CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            symbol TEXT NOT NULL,
            exchange TEXT NOT NULL,
            change_percent REAL NOT NULL,
            price REAL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    console.log('Database tables created successfully');
}

// Portfolio operations
function getAllStocks() {
    return db.prepare('SELECT * FROM portfolio ORDER BY created_at DESC').all();
}

function addStock(symbol, exchange) {
    const result = db.prepare('INSERT INTO portfolio (symbol, exchange) VALUES (?, ?)').run(symbol, exchange);
    return result.lastInsertRowid;
}

function removeStock(id) {
    db.prepare('DELETE FROM portfolio WHERE id = ?').run(id);
}

// Price history operations
function savePriceHistory(symbol, exchange, price, changeAmount, changePercent) {
    const result = db.prepare(
        `INSERT INTO price_history (symbol, exchange, price, change_amount, change_percent)
         VALUES (?, ?, ?, ?, ?)`
    ).run(symbol, exchange, price, changeAmount, changePercent);
    return result.lastInsertRowid;
}

function getPriceHistory(symbol, exchange, limit = 50) {
    return db.prepare(
        `SELECT * FROM price_history
         WHERE symbol = ? AND exchange = ?
         ORDER BY timestamp DESC
         LIMIT ?`
    ).all(symbol, exchange, limit);
}

// Alert operations
function createAlert(symbol, exchange, changePercent, price) {
    const result = db.prepare(
        `INSERT INTO alerts (symbol, exchange, change_percent, price)
         VALUES (?, ?, ?, ?)`
    ).run(symbol, exchange, changePercent, price);
    return result.lastInsertRowid;
}

function getRecentAlerts(limit = 20) {
    return db.prepare('SELECT * FROM alerts ORDER BY created_at DESC LIMIT ?').all(limit);
}

// Close database connection
function close() {
    db.close();
}

module.exports = {
    initialize,
    getAllStocks,
    addStock,
    removeStock,
    savePriceHistory,
    getPriceHistory,
    createAlert,
    getRecentAlerts,
    close
};
