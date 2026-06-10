const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  console.log('🚀 STARTING DOM AUTOMATION TEST FLOW USING PUPPETEER...');
  
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  try {
    // Step 1: Navigate to Login Page
    console.log('\nStep 1: Navigating to local Vite app Login page (http://localhost:5173/login)...');
    await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle2' });
    
    console.log('DOM: Login page loaded successfully. Saving screenshot...');
    await page.screenshot({ path: path.join(__dirname, 'sso_step1_login_page.png') });
    console.log('📸 Screenshot saved: sso_step1_login_page.png');

    // Step 2: Click the Google SSO Button
    console.log('\nStep 2: Locating and clicking the Google SSO button on the DOM...');
    const ssoBtnSelector = '.sso-provider-btn.google';
    await page.waitForSelector(ssoBtnSelector, { timeout: 5000 });
    
    // Trigger the redirect click
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle2' }),
      page.click(ssoBtnSelector)
    ]);
    
    console.log('DOM: Browser redirected successfully. Current URL:', page.url());
    
    // Step 3: Verify Mock Identity Provider Portal
    console.log('\nStep 3: Checking Mock Identity Provider Portal on port 5000...');
    await page.waitForSelector('#email-input', { timeout: 5000 });
    
    console.log('DOM: Mock Google Accounts page loaded successfully. Saving screenshot...');
    await page.screenshot({ path: path.join(__dirname, 'sso_step2_identity_provider.png') });
    console.log('📸 Screenshot saved: sso_step2_identity_provider.png');

    // Step 4: Fill federated login credentials
    console.log('\nStep 4: Filling corporate login credentials inside the Identity Provider DOM...');
    await page.type('#email-input', 'dom.test@polycab.com');
    await page.type('#password-input', 'corporatepass123');
    
    console.log('DOM: Clicking "Authenticate Federated Session"...');
    
    // Click submit and wait for the redirect back to the React app callback route
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle2' }),
      page.click('button[type="submit"]')
    ]);

    console.log('DOM: Redirect loop complete. Callback URL:', page.url());

    // Step 5: Wait for final Dashboard redirect
    console.log('\nStep 5: Waiting for /sso/callback to JIT-provision profile and redirect to Dashboard...');
    
    // Wait for App to load the main Dashboard component (wait for dashboard stats card or grid layout)
    await page.waitForFunction(() => window.location.pathname === '/', { timeout: 8000 });
    
    console.log('DOM: Final redirect succeeded! We are on the Main Dashboard.');
    console.log('Final URL:', page.url());
    
    console.log('Saving final authenticated Dashboard screenshot...');
    await page.screenshot({ path: path.join(__dirname, 'sso_step3_dashboard.png') });
    console.log('📸 Screenshot saved: sso_step3_dashboard.png');
    
    console.log('\n🏆 SINGLE SIGN-ON & DOM REDIRECT LOOP TEST COMPLETED SUCCESSFULLY!');
    
  } catch (error) {
    console.error('\n❌ DOM Automation Test failed with error:', error.message);
    // Take an error screenshot
    try {
      await page.screenshot({ path: path.join(__dirname, 'sso_error_state.png') });
      console.log('📸 Saved error state screenshot: sso_error_state.png');
    } catch (e) {}
  } finally {
    await browser.close();
  }
})();
