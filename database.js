const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'portfolio.db');
let db;

// Initialize database and create tables
function initialize() {
    return new Promise((resolve, reject) => {
        db = new sqlite3.Database(DB_PATH, (err) => {
            if (err) {
                reject(err);
                return;
            }
            console.log('📦 Connected to SQLite database');
            createTables().then(resolve).catch(reject);
        });
    });
}

function createTables() {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            // Portfolio table
            db.run(`
                CREATE TABLE IF NOT EXISTS portfolio (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    symbol TEXT NOT NULL,
                    exchange TEXT NOT NULL,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(symbol, exchange)
                )
            `, (err) => {
                if (err) console.error('Error creating portfolio table:', err);
            });

            // Price history table
            db.run(`
                CREATE TABLE IF NOT EXISTS price_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    symbol TEXT NOT NULL,
                    exchange TEXT NOT NULL,
                    price REAL NOT NULL,
                    change_amount REAL,
                    change_percent REAL,
                    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `, (err) => {
                if (err) console.error('Error creating price_history table:', err);
            });

            // Alerts table
            db.run(`
                CREATE TABLE IF NOT EXISTS alerts (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    symbol TEXT NOT NULL,
                    exchange TEXT NOT NULL,
                    change_percent REAL NOT NULL,
                    price REAL,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `, (err) => {
                if (err) {
                    console.error('Error creating alerts table:', err);
                    reject(err);
                } else {
                    console.log('✅ Database tables created successfully');
                    resolve();
                }
            });
        });
    });
}

// Portfolio operations
function getAllStocks() {
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM portfolio ORDER BY created_at DESC', [], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

function addStock(symbol, exchange) {
    return new Promise((resolve, reject) => {
        db.run(
            'INSERT INTO portfolio (symbol, exchange) VALUES (?, ?)',
            [symbol, exchange],
            function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            }
        );
    });
}

function removeStock(id) {
    return new Promise((resolve, reject) => {
        db.run('DELETE FROM portfolio WHERE id = ?', [id], (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
}

// Price history operations
function savePriceHistory(symbol, exchange, price, changeAmount, changePercent) {
    return new Promise((resolve, reject) => {
        db.run(
            `INSERT INTO price_history (symbol, exchange, price, change_amount, change_percent) 
             VALUES (?, ?, ?, ?, ?)`,
            [symbol, exchange, price, changeAmount, changePercent],
            function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            }
        );
    });
}

function getPriceHistory(symbol, exchange, limit = 50) {
    return new Promise((resolve, reject) => {
        db.all(
            `SELECT * FROM price_history 
             WHERE symbol = ? AND exchange = ? 
             ORDER BY timestamp DESC 
             LIMIT ?`,
            [symbol, exchange, limit],
            (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            }
        );
    });
}

// Alert operations
function createAlert(symbol, exchange, changePercent, price) {
    return new Promise((resolve, reject) => {
        db.run(
            `INSERT INTO alerts (symbol, exchange, change_percent, price) 
             VALUES (?, ?, ?, ?)`,
            [symbol, exchange, changePercent, price],
            function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            }
        );
    });
}

function getRecentAlerts(limit = 20) {
    return new Promise((resolve, reject) => {
        db.all(
            'SELECT * FROM alerts ORDER BY created_at DESC LIMIT ?',
            [limit],
            (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            }
        );
    });
}

// Close database connection
function close() {
    return new Promise((resolve, reject) => {
        db.close((err) => {
            if (err) reject(err);
            else resolve();
        });
    });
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
