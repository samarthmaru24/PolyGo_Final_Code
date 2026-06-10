const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

// Helper to programmatically scan and extract the latest OTP or Reset link from server logs
function getLatestTokenOrOtp(type) {
  const logPath = path.resolve(__dirname, 'dev_mail_log.json');
  if (!fs.existsSync(logPath)) {
    console.log('⚠️ Developer mail log not found.');
    return null;
  }
  try {
    const logs = JSON.parse(fs.readFileSync(logPath, 'utf8'));
    const filtered = logs.filter(l => l.type === type).sort((a, b) => b.timestamp - a.timestamp);
    if (filtered.length > 0) {
      return filtered[0].data;
    }
  } catch (e) {
    console.error('Error reading dev mail log:', e);
  }
  return null;
}

(async () => {
  console.log('==================================================================');
  console.log('🏆 STARTING MASTER DOM AUTOMATION SUITE: ALL FUNCTIONS');
  console.log('==================================================================');

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  await page.setViewport({ width: 1280, height: 800 });

  try {
    // ------------------------------------------------------------------
    // FLOW A: Federated SSO & JIT Auto-Provisioning
    // ------------------------------------------------------------------
    console.log('\n--- 🔑 FLOW A: STARTING FEDERATED SINGLE SIGN-ON (SSO) TEST ---');
    console.log('Step A1: Navigating to Login Page...');
    await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(__dirname, 'flowA_1_login.png') });
    console.log('📸 Saved screenshot: flowA_1_login.png');

    console.log('Step A2: Clicking Google SSO button on the DOM...');
    const googleBtn = '.sso-provider-btn.google';
    await page.waitForSelector(googleBtn, { timeout: 5000 });
    
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle2' }),
      page.click(googleBtn)
    ]);
    console.log('DOM: Redirected successfully to Identity Provider portal. Current URL:', page.url());
    await page.screenshot({ path: path.join(__dirname, 'flowA_2_sso_portal.png') });
    console.log('📸 Saved screenshot: flowA_2_sso_portal.png');

    console.log('Step A3: Filling credentials on the external IdP DOM...');
    await page.waitForSelector('#email-input', { timeout: 5000 });
    await page.type('#email-input', 'jane.doe@polycab.com');
    await page.type('#password-input', 'corporatesecure456');
    
    console.log('DOM: Clicking "Authenticate Federated Session"...');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle2' }),
      page.click('button[type="submit"]')
    ]);
    console.log('DOM: Handshake callback completed. Redirecting to app...');

    // Wait until logged in on Dashboard
    await page.waitForFunction(() => window.location.pathname === '/', { timeout: 8000 });
    console.log('DOM: Successfully authenticated! Reached Dashboard. URL:', page.url());
    await page.screenshot({ path: path.join(__dirname, 'flowA_3_dashboard.png') });
    console.log('📸 Saved screenshot: flowA_3_dashboard.png');

    console.log('Step A4: Performing DOM logout to reset session for next flow...');
    const logoutBtn = 'button[title="Logout"]';
    await page.waitForSelector(logoutBtn, { timeout: 5000 });
    
    // Use programmatic click to bypass any overlapping Toast notifications or layout offsets
    await page.evaluate((sel) => {
      const btn = document.querySelector(sel);
      if (btn) btn.click();
    }, logoutBtn);

    // Wait for the client-side React Router navigation to redirect to the Login screen
    await page.waitForFunction(() => window.location.pathname === '/login', { timeout: 5000 });
    console.log('DOM: Logged out successfully. Returned to Login Screen.');

    // ------------------------------------------------------------------
    // FLOW B: Forgot Password SMTP Reset Link Loop
    // ------------------------------------------------------------------
    console.log('\n--- ✉️ FLOW B: STARTING SMTP FORGOT PASSWORD RESET LOOP ---');
    console.log('Step B1: Clicking "Forgot Password" link on the DOM...');
    const forgotLink = '.forgot-link';
    await page.waitForSelector(forgotLink, { timeout: 5000 });
    await page.click(forgotLink);
    
    console.log('DOM: Reset form displayed. Typing email admin@polygo.com...');
    await page.waitForSelector('input[placeholder="Enter your email"]', { timeout: 5000 });
    await page.type('input[placeholder="Enter your email"]', 'admin@polygo.com');
    await page.screenshot({ path: path.join(__dirname, 'flowB_1_forgot_pwd.png') });
    console.log('📸 Saved screenshot: flowB_1_forgot_pwd.png');

    console.log('DOM: Clicking "Send Reset Link"...');
    await page.click('form button[type="submit"]');
    
    // Wait for the mock dispatch delay and check logs
    console.log('Step B2: Waiting for email dispatch and extracting token reset link from server logs...');
    await new Promise(r => setTimeout(r, 3000));
    
    const resetUrl = getLatestTokenOrOtp('reset');
    if (!resetUrl) {
      throw new Error('Failed to find generated password reset link in the server log files.');
    }
    console.log('🔍 Extracted Reset Link:', resetUrl);

    console.log('Step B3: Navigating browser to the reset URL...');
    await page.goto(resetUrl, { waitUntil: 'networkidle2' });
    await page.waitForSelector('input[placeholder="Min 6 characters"]', { timeout: 5000 });
    console.log('DOM: Password reset validation successful. Form displayed.');
    await page.screenshot({ path: path.join(__dirname, 'flowB_2_setup_pwd.png') });
    console.log('📸 Saved screenshot: flowB_2_setup_pwd.png');

    console.log('Step B4: Setting new credentials on the DOM...');
    await page.type('input[placeholder="Min 6 characters"]', 'adminpass999');
    await page.type('input[placeholder="Repeat your password"]', 'adminpass999');
    
    console.log('DOM: Clicking "Confirm Security Credentials"...');
    await page.click('button[type="submit"]');
    
    console.log('Step B5: Waiting for redirect back to Login Portal...');
    await page.waitForFunction(() => window.location.pathname === '/login', { timeout: 6000 });
    console.log('DOM: Redirect succeeded! Reached Login screen.');
    await page.screenshot({ path: path.join(__dirname, 'flowB_3_back_to_login.png') });
    console.log('📸 Saved screenshot: flowB_3_back_to_login.png');

    // ------------------------------------------------------------------
    // FLOW C: Credential Login + Multi-Factor Authentication (MFA)
    // ------------------------------------------------------------------
    console.log('\n--- 🛡️ FLOW C: STARTING CREDENTIAL SIGN IN & MFA CHALLENGE ---');
    console.log('Step C1: Submitting new credentials...');
    await page.waitForSelector('input[placeholder="e.g. EMP-001 or admin@polygo.com"]', { timeout: 5000 });
    await page.type('input[placeholder="e.g. EMP-001 or admin@polygo.com"]', 'admin');
    await page.type('input[placeholder="Enter your secure password"]', 'adminpass999');
    await page.screenshot({ path: path.join(__dirname, 'flowC_1_credentials.png') });
    console.log('📸 Saved screenshot: flowC_1_credentials.png');

    console.log('DOM: Clicking "Secure Sign In"...');
    await page.click('form button[type="submit"]');

    console.log('Step C2: Waiting for 6-digit MFA OTP Challenge interface to appear on the DOM...');
    await page.waitForSelector('#otp-input-0', { timeout: 5000 });
    console.log('DOM: Security Verification OTP card displayed.');
    await page.screenshot({ path: path.join(__dirname, 'flowC_2_mfa_challenge.png') });
    console.log('📸 Saved screenshot: flowC_2_mfa_challenge.png');

    console.log('Step C3: Waiting for OTP generation and reading code from server logs...');
    await new Promise(r => setTimeout(r, 3000));
    const otpCode = getLatestTokenOrOtp('otp');
    if (!otpCode) {
      throw new Error('Failed to find generated 6-digit MFA OTP code in the server log files.');
    }
    console.log('🔍 Extracted MFA OTP Code:', otpCode);

    console.log('Step C4: Inputting 6 digits one-by-one into autofocusing DOM input boxes...');
    const digits = otpCode.split('');
    for (let i = 0; i < 6; i++) {
      await page.type(`#otp-input-${i}`, digits[i]);
    }
    console.log('DOM: Digits filled. Auto-submitting...');

    // Wait until logged in on Dashboard
    await page.waitForFunction(() => window.location.pathname === '/', { timeout: 8000 });
    console.log('DOM: Successfully authorized! Reached authenticated Dashboard.');
    console.log('Final URL reached:', page.url());
    await page.screenshot({ path: path.join(__dirname, 'flowC_3_final_dashboard.png') });
    console.log('📸 Saved screenshot: flowC_3_final_dashboard.png');

    console.log('\n==================================================================');
    console.log('🏆 ALL THREE ENTERPRISE AUTH DOM TESTS PASSED SUCCESSFULLY!');
    console.log('==================================================================');

  } catch (error) {
    console.error('\n❌ DOM Automation Suite failed with error:', error.message);
    try {
      await page.screenshot({ path: path.join(__dirname, 'flow_error_state.png') });
      console.log('📸 Saved error state screenshot: flow_error_state.png');
    } catch (e) {}
  } finally {
    await browser.close();
  }
})();
