const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

const logDevMail = (type, email, data) => {
  try {
    const logPath = path.resolve(__dirname, '../dev_mail_log.json');
    let logs = [];
    if (fs.existsSync(logPath)) {
      try {
        logs = JSON.parse(fs.readFileSync(logPath, 'utf8'));
      } catch (e) {
        logs = [];
      }
    }
    logs.push({
      type,
      email,
      data,
      timestamp: Date.now()
    });
    fs.writeFileSync(logPath, JSON.stringify(logs, null, 2), 'utf8');
  } catch (e) {
    console.error('Failed to log dev mail:', e);
  }
};

const host = process.env.SMTP_HOST;
const port = process.env.SMTP_PORT;
const user = process.env.SMTP_USER;
const pass = process.env.SMTP_PASS;
const fromEmail = process.env.SMTP_FROM_EMAIL || 'no-reply@polygo.com';
const fromName = process.env.SMTP_FROM_NAME || 'PolyGo Inter-Mobility';

// Detect if SMTP details are actually set
const isConfigured = host && port && user && pass && user !== 'your_smtp_user';

let transporter = null;
if (isConfigured) {
  transporter = nodemailer.createTransport({
    host,
    port: parseInt(port),
    auth: { user, pass }
  });
}

const sendPasswordResetEmail = async (toEmail, resetLink) => {
  logDevMail('reset', toEmail, resetLink);
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Reset Your PolyGo Password</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
        .header { background: linear-gradient(135deg, #10b981, #059669); padding: 32px; text-align: center; color: white; }
        .logo { font-size: 24px; font-weight: 800; letter-spacing: -0.02em; margin: 0 0 8px 0; }
        .subtitle { font-size: 14px; opacity: 0.9; margin: 0; }
        .content { padding: 40px; }
        .greeting { font-size: 18px; font-weight: 700; color: #0f172a; margin-top: 0; margin-bottom: 16px; }
        .message { font-size: 15px; line-height: 1.6; color: #475569; margin-bottom: 32px; }
        .btn-wrapper { text-align: center; margin-bottom: 32px; }
        .btn { display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #10b981, #059669); color: #ffffff !important; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 15px; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2); }
        .expiry-notice { font-size: 12px; color: #94a3b8; text-align: center; margin-bottom: 24px; }
        .divider { border-top: 1px solid #e2e8f0; margin-bottom: 24px; }
        .footer { font-size: 12px; color: #64748b; text-align: center; padding: 0 40px 40px 40px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 class="logo">PolyGo</h1>
          <p class="subtitle">Inter-Mobility & Fleet Management</p>
        </div>
        <div class="content">
          <h2 class="greeting">Password Reset Request</h2>
          <p class="message">
            We received a request to reset the password for your PolyGo corporate account. 
            To proceed with setting up a new secure password, please click the link below:
          </p>
          <div class="btn-wrapper">
            <a href="${resetLink}" class="btn" target="_blank">Reset Password Now</a>
          </div>
          <p class="expiry-notice">This secure single-use link is valid for <strong>15 minutes</strong>.</p>
          <div class="divider"></div>
          <p style="font-size: 13px; color: #64748b; line-height: 1.5; margin: 0;">
            If you did not initiate this request, you can safely ignore this email. Your current password will remain unchanged.
          </p>
        </div>
        <div class="footer">
          &copy; 2026 Polycab India Ltd. All rights reserved.<br>
          This is an automated operational notification. Please do not reply directly to this message.
        </div>
      </div>
    </body>
    </html>
  `;

  if (!isConfigured) {
    console.log('\n==================================================================');
    console.log('📬 [DEVELOPMENT FALLBACK] PASSWORD RESET EMAIL GENERATED');
    console.log(`To User:     ${toEmail}`);
    console.log(`Reset Link:  ${resetLink}`);
    console.log('==================================================================\n');
    return { success: true, mode: 'fallback' };
  }

  const mailOptions = {
    from: `"${fromName}" <${fromEmail}>`,
    to: toEmail,
    subject: 'Reset Your PolyGo Password',
    text: `You requested a password reset for your PolyGo account. Please follow this link to reset your password: ${resetLink} (Link expires in 15 minutes)`,
    html: htmlContent
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`SMTP Reset Email successfully sent to ${toEmail}. Message ID: ${info.messageId}`);
    return { success: true, messageId: info.messageId, mode: 'smtp' };
  } catch (error) {
    console.error('SMTP sending failed, falling back to console logging:', error.message);
    console.log('\n==================================================================');
    console.log('📬 [FALLBACK LOG] PASSWORD RESET EMAIL');
    console.log(`To User:     ${toEmail}`);
    console.log(`Reset Link:  ${resetLink}`);
    console.log('==================================================================\n');
    return { success: true, mode: 'fallback', error: error.message };
  }
};

const sendMfaOtpEmail = async (toEmail, otpCode) => {
  logDevMail('otp', toEmail, otpCode);
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your PolyGo MFA Code</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 0; }
        .container { max-width: 500px; margin: 40px auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
        .header { background: linear-gradient(135deg, #10b981, #059669); padding: 24px; text-align: center; color: white; }
        .logo { font-size: 22px; font-weight: 800; letter-spacing: -0.02em; margin: 0 0 4px 0; }
        .subtitle { font-size: 13px; opacity: 0.9; margin: 0; }
        .content { padding: 32px; text-align: center; }
        .greeting { font-size: 18px; font-weight: 700; color: #0f172a; margin-top: 0; margin-bottom: 12px; }
        .message { font-size: 14px; line-height: 1.5; color: #475569; margin-bottom: 24px; }
        .otp-box { display: inline-block; padding: 12px 24px; background-color: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 28px; font-weight: 800; letter-spacing: 0.25em; color: #065f46; margin-bottom: 24px; text-indent: 0.125em; }
        .expiry-notice { font-size: 12px; color: #94a3b8; margin-bottom: 24px; }
        .divider { border-top: 1px solid #e2e8f0; margin-bottom: 20px; }
        .footer { font-size: 11px; color: #64748b; text-align: center; padding: 0 32px 32px 32px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 class="logo">PolyGo</h1>
          <p class="subtitle">Secure Enterprise Sign In</p>
        </div>
        <div class="content">
          <h2 class="greeting">Verification Code</h2>
          <p class="message">
            To finalize your access to the PolyGo corporate platform, please use the following one-time verification code:
          </p>
          <div class="otp-box">${otpCode}</div>
          <p class="expiry-notice">This verification code is secure and valid for only <strong>5 minutes</strong>.</p>
          <div class="divider"></div>
          <p style="font-size: 12px; color: #64748b; text-align: left; line-height: 1.5; margin: 0;">
            <strong>Security Warning:</strong> PolyGo Administrators will never ask you to share your OTP code over email, phone, or messaging apps. If you did not initiate this request, someone else may be attempting to log in. Please report this to IT security immediately.
          </p>
        </div>
        <div class="footer">
          &copy; 2026 Polycab India Ltd. All rights reserved.<br>
          This is an automated operational notification.
        </div>
      </div>
    </body>
    </html>
  `;

  if (!isConfigured) {
    console.log('\n==================================================================');
    console.log('📬 [DEVELOPMENT FALLBACK] MFA OTP EMAIL GENERATED');
    console.log(`To User:     ${toEmail}`);
    console.log(`OTP Code:    ${otpCode}`);
    console.log('==================================================================\n');
    return { success: true, mode: 'fallback' };
  }

  const mailOptions = {
    from: `"${fromName}" <${fromEmail}>`,
    to: toEmail,
    subject: `PolyGo Secure OTP: ${otpCode}`,
    text: `Your PolyGo one-time verification code is ${otpCode}. Code is valid for 5 minutes.`,
    html: htmlContent
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`MFA OTP Email successfully sent to ${toEmail}. Message ID: ${info.messageId}`);
    return { success: true, messageId: info.messageId, mode: 'smtp' };
  } catch (error) {
    console.error('SMTP OTP sending failed, falling back to console logging:', error.message);
    console.log('\n==================================================================');
    console.log('📬 [FALLBACK LOG] MFA OTP EMAIL');
    console.log(`To User:     ${toEmail}`);
    console.log(`OTP Code:    ${otpCode}`);
    console.log('==================================================================\n');
    return { success: true, mode: 'fallback', error: error.message };
  }
};

module.exports = { sendPasswordResetEmail, sendMfaOtpEmail };
