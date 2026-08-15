const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Enforce an absolute path directly to your backend folder database file
const dbPath = path.join(__dirname, 'ics_local.db');

function connectDB() {
    return new Promise((resolve, reject) => {
        const db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error("SQLite Connection Error: ", err.message);
                reject(err);
            } else {
                // Ensure table structures exist if this is a newly generated instances file
                db.run(`CREATE TABLE IF NOT EXISTS products (
                    product_id INTEGER PRIMARY KEY AUTOINCREMENT,
                    product_name TEXT NOT NULL,
                    product_description TEXT,
                    target_minimum_stock INTEGER DEFAULT 0
                )`, (tableErr) => {
                    if (tableErr) console.error("Table creation check failed:", tableErr);
                });
                
                resolve(db);
            }
        });
    });
}

module.exports = connectDB;