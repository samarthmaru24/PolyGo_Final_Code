const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'polygo.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullName TEXT,
    employeeId TEXT UNIQUE,
    mobile TEXT,
    email TEXT UNIQUE,
    department TEXT,
    role TEXT,
    username TEXT UNIQUE,
    password TEXT,
    profilePhoto TEXT,
    joiningDate TEXT,
    status TEXT DEFAULT 'Active'
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS login_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    loginTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    ipAddress TEXT
  )`);

  // Insert default super admin if not exists
  db.get("SELECT * FROM users WHERE role = 'Admin'", (err, row) => {
    if (!row) {
      const hash = bcrypt.hashSync('admin123', 10);
      db.run(`INSERT INTO users (fullName, employeeId, email, role, username, password, status) 
              VALUES ('Super Admin', 'EMP-001', 'admin@polygo.com', 'Admin', 'admin', ?, 'Active')`, [hash]);
      console.log('Default Admin created: admin / admin123');
    }
  });
});

module.exports = db;
