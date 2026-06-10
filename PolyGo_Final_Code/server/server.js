require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');
const { authenticateToken, requireRole, SECRET } = require('./auth');

const app = express();
app.use(cors());
app.use(express.json());

// --- Auth Routes ---
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  db.get("SELECT * FROM users WHERE username = ? OR email = ?", [username, username], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    if (user.status !== 'Active') return res.status(403).json({ error: "Account is deactivated" });

    const validPass = bcrypt.compareSync(password, user.password);
    if (!validPass) return res.status(401).json({ error: "Invalid credentials" });

    // Log the login
    db.run("INSERT INTO login_logs (userId, ipAddress) VALUES (?, ?)", [user.id, req.ip || '127.0.0.1']);

    const token = jwt.sign({ id: user.id, role: user.role, name: user.fullName }, SECRET, { expiresIn: '8h' });
    
    // Remove password from response
    delete user.password;
    res.json({ token, user });
  });
});

// --- Admin Employee Management Routes ---
app.get('/api/users', authenticateToken, requireRole(['Admin', 'Supervisor']), (req, res) => {
  db.all("SELECT id, fullName, employeeId, mobile, email, department, role, username, profilePhoto, joiningDate, status FROM users", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/users', authenticateToken, requireRole(['Admin']), (req, res) => {
  const { fullName, employeeId, mobile, email, department, role, username, password, joiningDate, status } = req.body;
  const hash = bcrypt.hashSync(password, 10);
  
  db.run(`INSERT INTO users (fullName, employeeId, mobile, email, department, role, username, password, joiningDate, status) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, 
    [fullName, employeeId, mobile, email, department, role, username, hash, joiningDate, status || 'Active'], 
    function(err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ id: this.lastID, message: "User created successfully" });
    });
});

app.put('/api/users/:id', authenticateToken, requireRole(['Admin']), (req, res) => {
  const { fullName, mobile, email, department, role, username, status } = req.body;
  
  db.run(`UPDATE users SET fullName=?, mobile=?, email=?, department=?, role=?, username=?, status=? WHERE id=?`,
    [fullName, mobile, email, department, role, username, status, req.params.id],
    function(err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ message: "User updated successfully" });
    });
});

app.delete('/api/users/:id', authenticateToken, requireRole(['Admin']), (req, res) => {
  db.run(`DELETE FROM users WHERE id=?`, [req.params.id], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: "User deleted successfully" });
  });
});

app.post('/api/users/:id/reset-password', authenticateToken, requireRole(['Admin']), (req, res) => {
  const { newPassword } = req.body;
  const hash = bcrypt.hashSync(newPassword, 10);
  
  db.run(`UPDATE users SET password=? WHERE id=?`, [hash, req.params.id], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: "Password reset successfully" });
  });
});

// --- Profile Routes ---
app.get('/api/users/me', authenticateToken, (req, res) => {
  db.get("SELECT id, fullName, employeeId, mobile, email, department, role, username, profilePhoto, joiningDate, status FROM users WHERE id = ?", [req.user.id], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(user);
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
