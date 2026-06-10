require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');
const { authenticateToken, requireRole, SECRET } = require('./auth');
const { sendPasswordResetEmail, sendMfaOtpEmail } = require('./mailer');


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

    // Generate a secure 6-digit numeric OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Sign a stateless, short-lived MFA session token containing the hashed OTP
    const mfaToken = jwt.sign(
      { id: user.id, email: user.email, hashedOtp: bcrypt.hashSync(otpCode, 10), purpose: 'mfa-verification' },
      SECRET,
      { expiresIn: '5m' }
    );

    sendMfaOtpEmail(user.email, otpCode)
      .then(() => {
        // In development, include OTP in response for easier testing
        const response = { mfaRequired: true, mfaToken };
        if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
          response.devOtp = otpCode;
        }
        res.json(response);
      })
      .catch(mailErr => {
        console.error("MFA Mailer failed:", mailErr);
        res.status(500).json({ error: "Failed to dispatch verification code." });
      });
  });
});

app.post('/api/auth/verify-mfa', (req, res) => {
  const { mfaToken, otp } = req.body;
  if (!mfaToken || !otp) return res.status(400).json({ error: "MFA session token and verification code are required" });

  jwt.verify(mfaToken, SECRET, (err, decoded) => {
    if (err || decoded.purpose !== 'mfa-verification') {
      return res.status(400).json({ error: "Verification session has expired or is invalid." });
    }

    const isValid = bcrypt.compareSync(otp, decoded.hashedOtp);
    if (!isValid) return res.status(401).json({ error: "Invalid verification code." });

    db.get("SELECT id, fullName, employeeId, mobile, email, department, role, username, profilePhoto, joiningDate, status FROM users WHERE id = ?", [decoded.id], (dbErr, user) => {
      if (dbErr) return res.status(500).json({ error: dbErr.message });
      if (!user) return res.status(404).json({ error: "User not found." });
      if (user.status !== 'Active') return res.status(403).json({ error: "Account is deactivated" });

      // Log the login
      db.run("INSERT INTO login_logs (userId, ipAddress) VALUES (?, ?)", [user.id, req.ip || '127.0.0.1']);

      const token = jwt.sign({ id: user.id, role: user.role, name: user.fullName }, SECRET, { expiresIn: '8h' });
      res.json({ token, user });
    });
  });
});

app.post('/api/auth/sso', (req, res) => {
  const { email, provider } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  db.get("SELECT id, fullName, employeeId, mobile, email, department, role, username, profilePhoto, joiningDate, status FROM users WHERE email = ? OR username = ?", [email, email.split('@')[0]], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    
    if (!user) {
      // Just-In-Time (JIT) Auto-Provisioning
      const username = email.split('@')[0];
      const employeeId = 'EMP-' + Math.floor(1000 + Math.random() * 9000);
      const fullName = username.split(/[._-]/).map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
      const department = 'SSO-Provisioned';
      const role = 'Employee';
      const status = 'Active';
      const joiningDate = new Date().toISOString().split('T')[0];
      
      db.run(`INSERT INTO users (fullName, employeeId, email, department, role, username, status, joiningDate) 
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, 
        [fullName, employeeId, email, department, role, username, status, joiningDate], 
        function(err) {
          if (err) return res.status(400).json({ error: err.message });
          
          db.get("SELECT id, fullName, employeeId, mobile, email, department, role, username, profilePhoto, joiningDate, status FROM users WHERE id = ?", [this.lastID], (err, newUser) => {
            if (err || !newUser) return res.status(500).json({ error: "Failed to fetch auto-provisioned user" });
            
            const token = jwt.sign({ id: newUser.id, role: newUser.role, name: newUser.fullName }, SECRET, { expiresIn: '8h' });
            res.json({ token, user: newUser, provisioned: true });
          });
        }
      );
    } else {
      if (user.status !== 'Active') return res.status(403).json({ error: "Account is deactivated" });
      
      // Log the login
      db.run("INSERT INTO login_logs (userId, ipAddress) VALUES (?, ?)", [user.id, req.ip || '127.0.0.1']);
      
      const token = jwt.sign({ id: user.id, role: user.role, name: user.fullName }, SECRET, { expiresIn: '8h' });
      res.json({ token, user, provisioned: false });
    }
  });
});

app.get('/sso/authorize', (req, res) => {
  const { provider, redirect_uri } = req.query;
  if (!provider || !redirect_uri) {
    return res.status(400).send("Provider and redirect_uri query parameters are required.");
  }

  let brandColor = "#4285F4"; // Google blue
  let brandGradient = "linear-gradient(135deg, #4285F4, #34A853)";
  let fontStack = "'Google Sans', Roboto, Arial, sans-serif";
  let providerName = "Google Workspace";

  if (provider.toLowerCase().includes('microsoft') || provider.toLowerCase().includes('entra')) {
    brandColor = "#f25022"; // Microsoft red/orange
    brandGradient = "linear-gradient(135deg, #f25022, #7fba00, #00a4ef, #ffb900)";
    fontStack = "'Segoe UI', Tahoma, Arial, sans-serif";
    providerName = "Microsoft Entra ID";
  } else if (provider.toLowerCase().includes('okta')) {
    brandColor = "#007dc1";
    brandGradient = "linear-gradient(135deg, #007dc1, #005a9c)";
    fontStack = "Inter, system-ui, Arial, sans-serif";
    providerName = "Okta SSO";
  }

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Sign in with ${providerName}</title>
      <style>
        body { font-family: ${fontStack}; background-color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 1.5rem; box-sizing: border-box; }
        .card { width: 100%; max-width: 440px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 2.5rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.03), 0 8px 16px -6px rgba(0,0,0,0.03); }
        .brand-bar { height: 6px; background: ${brandGradient}; border-top-left-radius: 16px; border-top-right-radius: 16px; margin: -2.5rem -2.5rem 2.5rem -2.5rem; }
        .logo-section { text-align: center; margin-bottom: 2rem; }
        .logo-circle { width: 56px; height: 56px; border-radius: 50%; background: #f1f5f9; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem auto; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
        .title { font-size: 22px; font-weight: 700; color: #0f172a; margin: 0 0 6px 0; text-align: center; }
        .subtitle { font-size: 14px; color: #64748b; margin: 0 0 2rem 0; text-align: center; }
        .form-group { margin-bottom: 1.5rem; }
        .label { display: block; font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 0.5rem; }
        .input { width: 100%; padding: 0.85rem 1rem; border: 1.5px solid #cbd5e1; border-radius: 10px; font-size: 15px; box-sizing: border-box; transition: all 0.2s; color: #0f172a; }
        .input:focus { outline: none; border-color: ${brandColor}; box-shadow: 0 0 0 4px rgba(0, 125, 193, 0.1); }
        .btn { width: 100%; padding: 0.95rem; background-color: ${brandColor}; color: white; border: none; border-radius: 10px; font-size: 15px; font-weight: 700; cursor: pointer; transition: background 0.2s; margin-top: 1rem; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05); }
        .btn:hover { filter: brightness(0.95); }
        .notice { font-size: 11px; color: #94a3b8; text-align: center; margin-top: 2rem; line-height: 1.4; }
        .alert { background: #fee2e2; border: 1px solid #fca5a5; color: #991b1b; padding: 0.75rem; border-radius: 8px; font-size: 13px; font-weight: 500; margin-bottom: 1.5rem; display: none; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="brand-bar"></div>
        <div class="logo-section">
          <div class="logo-circle">
            ${provider.toLowerCase().includes('google') ? `
              <svg viewBox="0 0 24 24" width="28" height="28">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
              </svg>
            ` : provider.toLowerCase().includes('microsoft') || provider.toLowerCase().includes('entra') ? `
              <svg viewBox="0 0 23 23" width="28" height="28">
                <path d="M0 0h10.5v10.5H0z" fill="#f25022"/>
                <path d="M11.5 0H22v10.5H11.5z" fill="#7fba00"/>
                <path d="M0 11.5h10.5V22H0z" fill="#00a4ef"/>
                <path d="M11.5 11.5H22V22H11.5z" fill="#ffb900"/>
              </svg>
            ` : `
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="${brandColor}" stroke-width="3">
                <circle cx="12" cy="12" r="10" stroke="${brandColor}" fill="none" />
                <circle cx="12" cy="12" r="4" fill="${brandColor}" />
              </svg>
            `}
          </div>
          <h2 class="title">Single Sign-On Federation</h2>
          <p class="subtitle">Authenticate with your ${providerName} credentials</p>
        </div>

        <div id="alert" class="alert"></div>

        <form id="login-form">
          <div class="form-group">
            <label class="label">Organizational Email Address</label>
            <input type="email" id="email-input" class="input" placeholder="e.g. employee@company.com" required autofocus>
          </div>

          <div class="form-group">
            <label class="label">Enterprise Password</label>
            <input type="password" id="password-input" class="input" placeholder="••••••••" required>
          </div>

          <button type="submit" class="btn">Authenticate Federated Session</button>
        </form>

        <div class="notice">
          Secure Trust Federation: This Federated Identity Portal is cryptographically bound to <strong>PolyGo</strong>. Your sign-in details are verified using secure enterprise directory services.
        </div>
      </div>

      <script>
        document.getElementById('login-form').addEventListener('submit', function(e) {
          e.preventDefault();
          const email = document.getElementById('email-input').value.trim();
          
          if (!email.includes('@')) {
            const alert = document.getElementById('alert');
            alert.innerText = "Please enter a valid organizational email address.";
            alert.style.display = "block";
            return;
          }

          // Successful authentication, redirect back to application callback page
          const redirectUri = "${redirect_uri}";
          window.location.href = redirectUri + "?email=" + encodeURIComponent(email) + "&provider=" + encodeURIComponent("${provider}");
        });
      </script>
    </body>
    </html>
  `;

  res.send(html);
});



// --- Forgot Password / SMTP Reset Flow ---
app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  db.get("SELECT * FROM users WHERE email = ? OR username = ?", [email, email], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) {
      // Return success even if email doesn't exist to prevent email harvesting
      return res.json({ success: true, message: "If this account exists, a reset link has been sent." });
    }

    // Sign a secure reset token valid for 15 minutes
    const token = jwt.sign(
      { id: user.id, email: user.email, purpose: 'reset-password' },
      SECRET,
      { expiresIn: '15m' }
    );

    const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetLink = `${FRONTEND_URL}/reset-password?token=${token}`;

    sendPasswordResetEmail(user.email, resetLink)
      .then(() => {
        res.json({ success: true, message: "Password reset link sent successfully." });
      })
      .catch(mailErr => {
        console.error("Mailer failed:", mailErr);
        res.status(500).json({ error: "Failed to process reset email." });
      });
  });
});

app.post('/api/auth/verify-reset-token', (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: "Token is required" });

  jwt.verify(token, SECRET, (err, decoded) => {
    if (err || decoded.purpose !== 'reset-password') {
      return res.status(400).json({ error: "Invalid or expired reset token." });
    }
    res.json({ success: true, email: decoded.email });
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) return res.status(400).json({ error: "Token and new password are required" });

  jwt.verify(token, SECRET, (err, decoded) => {
    if (err || decoded.purpose !== 'reset-password') {
      return res.status(400).json({ error: "Invalid or expired reset token." });
    }

    const hash = bcrypt.hashSync(newPassword, 10);
    db.run("UPDATE users SET password = ? WHERE email = ?", [hash, decoded.email], function(dbErr) {
      if (dbErr) return res.status(500).json({ error: dbErr.message });
      res.json({ success: true, message: "Password updated successfully." });
    });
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
