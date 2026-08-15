const express = require("express");
const cors = require("cors");
const connectDB = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

// --- DASHBOARD METRICS ---
app.get("/dashboard-metrics", async (req, res) => {
    let db;
    try {
        db = await connectDB();
        
        const sql = `
            SELECT 
                (SELECT COUNT(*) FROM products WHERE product_name NOT LIKE '[CATEGORY] %') as product_count,
                (SELECT COUNT(*) FROM stocks) as stock_count,
                (SELECT COUNT(*) FROM suppliers) as supplier_count,
                (SELECT COUNT(*) FROM transactions) as transaction_count,
                (SELECT COUNT(*) FROM products WHERE product_name LIKE '[CATEGORY] %') as category_count
        `;
        
        db.get(sql, [], (err, row) => {
            if (err) {
                console.error("Dashboard Metrics Error:", err);
                return res.status(500).send(err.message);
            }
            res.json({
                categories: row.category_count || 0,
                products: row.product_count || 0,
                stock: row.stock_count || 0,
                suppliers: row.supplier_count || 0,
                transactions: row.transaction_count || 0
            });
        });
    } catch (err) {
        console.error("Dashboard Server Error:", err);
        res.status(500).send(err.message);
    }
});

// --- PRODUCTS ---
app.get("/products", async (req, res) => {
    let db;
    try {
        db = await connectDB();
        db.all("SELECT * FROM products WHERE product_name NOT LIKE '[CATEGORY] %'", [], (err, rows) => {
            if (err) {
                console.error("Fetch Products Error:", err);
                return res.status(500).send(err.message);
            }
            res.json(rows);
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.post("/add-product", async (req, res) => {
    let db;
    try {
        db = await connectDB();
        const sql = `INSERT INTO products (product_name, product_description, target_minimum_stock) VALUES (?, ?, ?)`;
        db.run(sql, [
            req.body.product_name,
            req.body.product_description,
            parseInt(req.body.target_minimum_stock) || 0
        ], function(err) {
            if (err) {
                console.error("Insert Product Error:", err);
                return res.status(500).send(err.message);
            }
            res.send("Product registered successfully");
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// --- SUPPLIERS ---
app.get("/suppliers", async (req, res) => {
    let db;
    try {
        db = await connectDB();
        db.all("SELECT * FROM suppliers", [], (err, rows) => {
            if (err) {
                console.error("Fetch Suppliers Error:", err);
                return res.status(500).send(err.message);
            }
            res.json(rows);
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.post("/add-supplier", async (req, res) => {
    let db;
    try {
        db = await connectDB();
        const sql = `INSERT INTO suppliers (supplier_name, contact_name, phone_number, email_address) VALUES (?, ?, ?, ?)`;
        db.run(sql, [
            req.body.supplier_name,
            req.body.contact_name,
            req.body.phone_number,
            req.body.email_address
        ], function(err) {
            if (err) {
                console.error("Insert Supplier Error:", err);
                return res.status(500).send(err.message);
            }
            res.send("Supplier registered successfully");
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// --- STOCKS ---
app.get("/stocks", async (req, res) => {
    let db;
    try {
        db = await connectDB();
        const sql = `
            SELECT s.stock_id, s.batch_number, s.current_quantity, p.product_name, sup.supplier_name 
            FROM stocks s 
            LEFT JOIN products p ON s.product_id = p.product_id 
            LEFT JOIN suppliers sup ON s.supplier_id = sup.supplier_id`;
            
        db.all(sql, [], (err, rows) => {
            if (err) {
                console.error("Fetch Stocks Error:", err);
                return res.status(500).send(err.message);
            }
            res.json(rows);
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.post("/add-stock", async (req, res) => {
    let db;
    try {
        db = await connectDB();
        const sql = `INSERT INTO stocks (product_id, supplier_id, batch_number, current_quantity) VALUES (?, ?, ?, ?)`;
        db.run(sql, [
            parseInt(req.body.product_id),
            parseInt(req.body.supplier_id),
            req.body.batch_number,
            parseInt(req.body.current_quantity)
        ], function(err) {
            if (err) {
                console.error("Insert Stock Error:", err);
                return res.status(500).send(err.message);
            }
            res.send("Stock allocated successfully");
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// --- CATEGORIES ---
app.get("/categories", async (req, res) => {
    let db;
    try {
        db = await connectDB();
        db.all("SELECT * FROM products WHERE product_name LIKE '[CATEGORY] %'", [], (err, rows) => {
            if (err) {
                console.error("Fetch Categories Error:", err);
                return res.status(500).send(err.message);
            }
            res.json(rows);
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.post("/add-category", async (req, res) => {
    let db;
    try {
        db = await connectDB();
        const sql = `INSERT INTO products (product_name, product_description, target_minimum_stock) VALUES (?, ?, 0)`;
        const categoryName = `[CATEGORY] ${req.body.category_name}`;
        
        db.run(sql, [categoryName, req.body.category_description], function(err) {
            if (err) {
                console.error("Insert Category Error:", err);
                return res.status(500).send(err.message);
            }
            res.send("Category registered successfully");
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// --- TRANSACTIONS (FIXED QUERY) ---
app.get("/transactions", async (req, res) => {
    let db;
    try {
        db = await connectDB();
        // Removed t.transaction_date to prevent SQLITE_ERROR
        const sql = `
            SELECT t.transaction_id, t.transaction_type, t.quantity, p.product_name 
            FROM transactions t
            LEFT JOIN products p ON t.product_id = p.product_id`;
            
        db.all(sql, [], (err, rows) => {
            if (err) {
                console.error("Fetch Transactions Error:", err);
                return res.status(500).send(err.message);
            }
            res.json(rows);
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.post("/add-transaction", async (req, res) => {
    let db;
    try {
        db = await connectDB();
        
        // Formulate safe integer casting
        const pId = parseInt(req.body.product_id);
        const txType = req.body.transaction_type;
        const qty = parseInt(req.body.quantity);

        if (!pId || !txType || !qty) {
            return res.status(400).send("Missing required payload parameters.");
        }

        // Try inserting into standard schema combinations to bypass variations
        const sqlAlternative = `INSERT INTO transactions (product_id, transaction_type, quantity) VALUES (?, ?, ?)`;
        
        db.run(sqlAlternative, [pId, txType, qty], function(err) {
            if (err) {
                // If it fails due to column name casing, fall back to capital variations automatically
                const sqlBackup = `INSERT INTO transactions (PRODUCT_ID, TRANSACTION_TYPE, QUANTITY) VALUES (?, ?, ?)`;
                
                db.run(sqlBackup, [pId, txType, qty], function(backupErr) {
                    if (backupErr) {
                        console.error("Critical database execution failure:", backupErr);
                        return res.status(500).send(backupErr.message);
                    }
                    res.send("Transaction executed successfully via schema fallback.");
                });
            } else {
                res.send("Transaction executed successfully.");
            }
        });
    } catch (err) {
        console.error("Server connection breakdown:", err);
        res.status(500).send(err.message);
    }
});

app.listen(5000, () => {
    console.log("System Engine deployed live on Port 5000");
});