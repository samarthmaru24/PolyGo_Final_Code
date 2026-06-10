import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Car, Lock, Mail, Eye, EyeOff, Shield, User, Navigation, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login, ssoLogin, verifyMfa } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Corporate SSO States
  const [ssoProvider, setSsoProvider] = useState(null);
  const [ssoStep, setSsoStep] = useState(1);
  const [ssoEmail, setSsoEmail] = useState('');
  const [ssoError, setSsoError] = useState('');

  // MFA States
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaToken, setMfaToken] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [mfaLoading, setMfaLoading] = useState(false);
  const [mfaError, setMfaError] = useState('');
  const [devOtp, setDevOtp] = useState(''); // For development - displays OTP

  const handleSSOInitiate = (provider) => {
    setSsoProvider(provider);
    setSsoStep(1);
    setSsoEmail('');
    setSsoError('');
  };

  const handleSSOSubmit = async (e) => {
    e.preventDefault();
    if (!ssoEmail) {
      setSsoError('Corporate Email is required.');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(ssoEmail)) {
      setSsoError('Please enter a valid email address.');
      return;
    }

    setSsoError('');
    setSsoStep(2);

    // Simulated network authentication delay for premium feel
    setTimeout(async () => {
      try {
        const result = await ssoLogin(ssoEmail, ssoProvider);
        if (result.success) {
          setSsoStep(3);
          toast.success(result.provisioned ? 'SSO Profile Auto-Provisioned!' : 'SSO Sign In Complete!');
          setTimeout(() => {
            setSsoProvider(null);
            navigate('/');
          }, 1800);
        } else {
          setSsoStep(1);
          setSsoError(result.error || 'Enterprise auth failed.');
        }
      } catch (err) {
        setSsoStep(1);
        setSsoError('SSO Server is temporarily offline.');
      }
    }, 2000);
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address.');
      return;
    }
    
    setResetLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        toast.success('Password reset link has been sent to your email.');
        setIsForgotPassword(false);
      } else {
        toast.error(data.error || 'Failed to send reset link.');
      }
    } catch (err) {
      toast.error('Unable to reach auth server.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleOtpChange = (value, index) => {
    if (isNaN(value)) return;

    const newDigits = [...otpDigits];
    newDigits[index] = value.substring(value.length - 1);
    setOtpDigits(newDigits);

    if (newDigits[index] !== '' && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === 'Backspace' && otpDigits[index] === '' && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      if (prevInput) {
        prevInput.focus();
        const newDigits = [...otpDigits];
        newDigits[index - 1] = '';
        setOtpDigits(newDigits);
      }
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pastedData)) {
      const newDigits = pastedData.split('');
      setOtpDigits(newDigits);
      document.getElementById('otp-input-5')?.focus();
    }
  };

  const handleMfaVerify = async (e) => {
    if (e) e.preventDefault();
    const otp = otpDigits.join('');
    if (otp.length !== 6) {
      setMfaError('Please enter all 6 digits.');
      return;
    }

    setMfaLoading(true);
    setMfaError('');
    try {
      const result = await verifyMfa(mfaToken, otp);
      if (result.success) {
        toast.success('Verification successful! Welcome back.');
        navigate('/');
      } else {
        setMfaError(result.error || 'Verification failed. Incorrect OTP.');
      }
    } catch (err) {
      setMfaError('Authentication server is offline.');
    } finally {
      setMfaLoading(false);
    }
  };

  useEffect(() => {
    if (mfaRequired && otpDigits.every(digit => digit !== '')) {
      handleMfaVerify();
    }
  }, [otpDigits, mfaRequired]);

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Please enter both email and password.');
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      if (result.mfaRequired) {
        setMfaToken(result.mfaToken);
        setOtpDigits(['', '', '', '', '', '']);
        setMfaError('');
        setMfaRequired(true);
        // Development feature - display OTP
        if (result.devOtp) {
          setDevOtp(result.devOtp);
          console.log('%c🔐 OTP for Development: ' + result.devOtp, 'background: #10b981; color: white; padding: 8px 12px; border-radius: 4px; font-weight: bold; font-size: 16px;');
          toast.success('MFA OTP sent! (Dev: ' + result.devOtp + ')');
        } else {
          toast.success('MFA Verification OTP sent!');
        }
      } else {
        toast.success(`Welcome back!`);
        navigate('/'); 
      }
    } else {
      toast.error(result.error || 'Login failed. Invalid credentials.');
    }
  };

  // Internal styles for the enterprise login design with white/light-green theme
  const styles = `
    .login-wrapper {
      --bg-main: #f0fdf4; /* very light green */
      --bg-left: var(--card-bg);
      --bg-card: rgba(255, 255, 255, 0.85);
      --text-main: #064e3b;
      --text-muted: #475569;
      --text-inverse: var(--card-bg);
      --primary: #10b981; /* emerald-500 */
      --primary-dark: #059669; /* emerald-600 */
      --primary-light: #6ee7b7; /* emerald-300 */
      --border-color: #d1fae5;
      --input-bg: var(--card-bg);
      --input-border: var(--border-light);
      --glass-border: rgba(255, 255, 255, 0.8);
      --card-shadow: 0 25px 50px -12px rgba(16, 185, 129, 0.15), 0 0 0 1px rgba(16,185,129,0.05);
      --feature-bg: rgba(16, 185, 129, 0.05);
      --feature-border: rgba(16, 185, 129, 0.1);
      --feature-hover: rgba(16, 185, 129, 0.1);
      --floating-bg: rgba(16, 185, 129, 0.05);
      --pattern-color: rgba(16, 185, 129, 0.1);
    }
    
    .login-wrapper.dark {
      --bg-main: #022c22;
      --bg-left: #064e3b;
      --bg-card: rgba(2, 44, 34, 0.7);
      --text-main: var(--bg-muted-alt);
      --text-muted: #94a3b8;
      --text-inverse: var(--bg-muted-alt);
      --primary: #10b981;
      --primary-dark: #34d399;
      --primary-light: #059669;
      --border-color: #065f46;
      --input-bg: #022c22;
      --input-border: #065f46;
      --glass-border: rgba(16, 185, 129, 0.2);
      --card-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(16,185,129,0.2);
      --feature-bg: rgba(255, 255, 255, 0.05);
      --feature-border: rgba(255, 255, 255, 0.08);
      --feature-hover: rgba(255, 255, 255, 0.1);
      --floating-bg: rgba(255, 255, 255, 0.03);
      --pattern-color: rgba(255, 255, 255, 0.05);
    }

    .login-container {
      display: flex;
      min-height: 100vh;
      width: 100%;
      font-family: 'Inter', system-ui, sans-serif;
      overflow: hidden;
      background: var(--bg-main);
      color: var(--text-main);
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      z-index: 50;
      transition: background-color 0.4s ease, color 0.4s ease;
    }
    
    /* Theme Toggle */
    .theme-toggle {
      position: absolute;
      top: 2rem;
      right: 2rem;
      z-index: 100;
      background: var(--bg-card);
      border: 1px solid var(--glass-border);
      color: var(--text-main);
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.05);
      transition: all 0.3s ease;
      backdrop-filter: blur(8px);
    }

    .theme-toggle:hover {
      transform: scale(1.1);
      box-shadow: 0 6px 16px rgba(16, 185, 129, 0.2);
      color: var(--primary);
    }
    
    /* Left Panel */
    .left-panel {
      width: 40%;
      background: var(--bg-left);
      padding: 4rem;
      display: flex;
      flex-direction: column;
      justify-content: center;
      position: relative;
      overflow: hidden;
      border-right: 1px solid var(--border-color);
      transition: background-color 0.4s ease, border-color 0.4s ease;
    }
    
    @media (max-width: 968px) {
      .left-panel { display: none; }
      .right-panel { width: 100% !important; }
    }
    
    .pattern-bg {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      opacity: 1;
      background-image: 
        linear-gradient(var(--pattern-color) 1px, transparent 1px),
        linear-gradient(90deg, var(--pattern-color) 1px, transparent 1px);
      background-size: 40px 40px;
      z-index: 1;
      animation: panBackground 30s linear infinite;
      transition: background-image 0.4s ease;
    }

    @keyframes panBackground {
      0% { background-position: 0 0; }
      100% { background-position: 40px 40px; }
    }
    
    .floating-element {
      position: absolute;
      background: var(--floating-bg);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-radius: 50%;
      border: 1px solid var(--feature-border);
      z-index: 1;
      animation: float 8s ease-in-out infinite;
      transition: background 0.4s ease, border-color 0.4s ease;
    }
    
    @keyframes float {
      0% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-30px) rotate(10deg); }
      100% { transform: translateY(0px) rotate(0deg); }
    }
    
    .animated-cars-bg {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      z-index: 2;
      pointer-events: none;
      overflow: hidden;
    }

    .road-line {
      position: absolute;
      left: 0; right: 0;
      height: 2px;
      background-image: linear-gradient(to right, var(--pattern-color) 50%, transparent 50%);
      background-size: 30px 2px;
      opacity: 0.6;
    }

    .bg-car {
      position: absolute;
      color: var(--primary-dark);
      opacity: 0.25;
      animation-name: drive-car;
      animation-timing-function: linear;
      animation-iteration-count: infinite;
    }

    @keyframes drive-car {
      0% { transform: translateX(-200px); }
      100% { transform: translateX(100vw); }
    }
    
    .brand-content {
      position: relative;
      z-index: 10;
    }
    
    .brand-title {
      font-size: 2.8rem;
      font-weight: 800;
      margin-bottom: 1rem;
      letter-spacing: -0.025em;
      line-height: 1.1;
      color: var(--text-main);
      transition: color 0.4s ease;
    }
    
    .brand-subtitle {
      font-size: 1.15rem;
      color: var(--primary);
      margin-bottom: 3.5rem;
      line-height: 1.6;
      font-weight: 600;
      transition: color 0.4s ease;
    }
    
    .feature-list {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    
    .feature-item {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      background: var(--feature-bg);
      padding: 1.25rem 1.5rem;
      border-radius: 16px;
      backdrop-filter: blur(10px);
      border: 1px solid var(--feature-border);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      color: var(--text-main);
    }
    
    .feature-item:hover {
      transform: translateX(12px) scale(1.02);
      background: var(--feature-hover);
      box-shadow: 0 10px 25px -5px rgba(16, 185, 129, 0.1);
    }
    
    /* Right Panel */
    .right-panel {
      width: 60%;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    
    .right-panel::before {
      content: '';
      position: absolute;
      top: -15%; right: -10%;
      width: 600px; height: 600px;
      background: radial-gradient(circle, rgba(16,185,129,0.08) 0%, rgba(255,255,255,0) 70%);
      border-radius: 50%;
    }

    .right-panel::after {
      content: '';
      position: absolute;
      bottom: -15%; left: -10%;
      width: 500px; height: 500px;
      background: radial-gradient(circle, rgba(52,211,153,0.06) 0%, rgba(255,255,255,0) 70%);
      border-radius: 50%;
    }
    
    .login-card {
      width: 100%;
      max-width: 460px;
      background: var(--bg-card);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      border: 1px solid var(--glass-border);
      border-radius: 24px;
      padding: 3.5rem 3rem;
      box-shadow: var(--card-shadow);
      opacity: 0;
      transform: translateY(30px) scale(0.95);
      transition: opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), background 0.4s ease, border-color 0.4s ease, box-shadow 0.4s ease;
      z-index: 10;
    }
    
    .login-card.mounted {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
    
    .logo-container {
      width: 72px;
      height: 72px;
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.5rem;
      box-shadow: 0 10px 25px -5px rgba(16, 185, 129, 0.4);
      animation: pulse-shadow 3s infinite;
    }
    
    @keyframes pulse-shadow {
      0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
      70% { box-shadow: 0 0 0 20px rgba(16, 185, 129, 0); }
      100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
    }
    
    .login-title {
      text-align: center;
      font-size: 1.85rem;
      font-weight: 800;
      color: var(--text-main);
      margin-bottom: 0.5rem;
      letter-spacing: -0.02em;
    }
    
    .login-subtitle {
      text-align: center;
      color: var(--text-muted);
      margin-bottom: 2.5rem;
      font-size: 1rem;
      font-weight: 500;
    }
    
    /* Form Elements */
    .input-group {
      margin-bottom: 1.5rem;
      position: relative;
    }
    
    .input-label {
      display: block;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-muted);
      margin-bottom: 0.5rem;
      transition: color 0.3s ease;
    }
    
    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }
    
    .input-icon {
      position: absolute;
      left: 1.2rem;
      color: var(--text-muted);
      transition: color 0.3s ease;
    }
    
    .custom-input {
      width: 100%;
      padding: 0.95rem 1rem 0.95rem 3rem;
      background: var(--input-bg);
      border: 1.5px solid var(--input-border);
      border-radius: 14px;
      font-size: 1rem;
      color: var(--text-main);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: inset 0 2px 4px rgba(0,0,0,0.01);
      font-weight: 500;
    }
    
    .custom-input:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.15);
      background: var(--input-bg);
    }
    
    .custom-input:focus + .input-icon, 
    .custom-input:not(:placeholder-shown) + .input-icon {
      color: var(--primary);
    }

    .input-wrapper:focus-within .input-label {
      color: var(--primary);
    }
    
    .eye-btn {
      position: absolute;
      right: 1.2rem;
      background: none;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      transition: color 0.3s ease;
    }
    
    .eye-btn:hover { color: var(--primary); }
    
    .options-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      font-size: 0.9rem;
    }
    
    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      color: var(--text-muted);
      font-weight: 500;
      cursor: pointer;
    }
    
    .custom-checkbox {
      width: 1.2rem;
      height: 1.2rem;
      border-radius: 4px;
      border: 1.5px solid var(--input-border);
      accent-color: var(--primary);
      background: var(--input-bg);
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .forgot-link {
      color: var(--primary);
      font-weight: 600;
      text-decoration: none;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 0.9rem;
      transition: color 0.3s;
    }
    
    .forgot-link:hover { color: var(--primary-dark); }
    
    /* Buttons */
    .submit-btn {
      width: 100%;
      padding: 1.1rem;
      background: linear-gradient(135deg, var(--primary), var(--primary-light));
      color: white; /* Always white text on the button */
      border: none;
      border-radius: 14px;
      font-size: 1.05rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 8px 20px rgba(16, 185, 129, 0.25);
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 0.6rem;
      position: relative;
      overflow: hidden;
    }

    .submit-btn::after {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: linear-gradient(rgba(255,255,255,0.1), transparent);
      border-radius: 14px;
    }
    
    .submit-btn:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 25px rgba(16, 185, 129, 0.35);
    }
    
    .submit-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
      transform: none;
    }
    
    /* Roles section */
    .roles-section {
      margin-top: 2.5rem;
      padding-top: 1.8rem;
      border-top: 1px solid var(--border-color);
      text-align: center;
    }
    
    .roles-title {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-muted);
      margin-bottom: 1.2rem;
      font-weight: 700;
    }
    
    .badges-container {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.6rem;
    }
    
    .role-badge {
      font-size: 0.7rem;
      font-weight: 700;
      padding: 0.35rem 0.8rem;
      border-radius: 9999px;
      letter-spacing: 0.02em;
    }
    
    .badge-admin { background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }
    .badge-supervisor { background: #dbeafe; color: #1d4ed8; border: 1px solid #bfdbfe; }
    .badge-driver { background: #d1fae5; color: #047857; border: 1px solid #a7f3d0; }
    .badge-security { background: #ffedd5; color: #c2410c; border: 1px solid #fed7aa; }
    .badge-employee { background: #f3e8ff; color: #7e22ce; border: 1px solid #e9d5ff; }
    
    .help-text {
      text-align: center;
      margin-top: 1.8rem;
      font-size: 0.9rem;
      color: var(--text-muted);
      font-weight: 500;
    }
    
    .help-link {
      color: var(--text-main);
      font-weight: 700;
      text-decoration: none;
      transition: color 0.3s;
    }

    .help-link:hover { color: var(--primary); }
    
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }

    /* SSO Integration Styles */
    .sso-divider {
      display: flex;
      align-items: center;
      text-align: center;
      margin: 1.5rem 0;
      color: var(--text-muted);
      font-size: 0.8rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .sso-divider::before, .sso-divider::after {
      content: '';
      flex: 1;
      border-bottom: 1.5px solid var(--border-color);
    }
    .sso-divider:not(:empty)::before { margin-right: 1rem; }
    .sso-divider:not(:empty)::after { margin-left: 1rem; }

    .sso-buttons-container {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }

    .sso-provider-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.8rem 0.5rem;
      border: 1.5px solid var(--input-border);
      border-radius: 12px;
      background: var(--input-bg);
      color: var(--text-main);
      font-size: 0.85rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .sso-provider-btn:hover {
      background: var(--feature-hover);
      border-color: var(--primary);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.08);
    }

    .sso-provider-btn.google:hover { border-color: #4285F4; box-shadow: 0 4px 12px rgba(66, 133, 244, 0.15); }
    .sso-provider-btn.microsoft:hover { border-color: #00a4ef; box-shadow: 0 4px 12px rgba(0, 164, 239, 0.15); }
    .sso-provider-btn.okta:hover { border-color: #007dc1; box-shadow: 0 4px 12px rgba(0, 125, 193, 0.15); }

    /* Interactive SSO Modal Portal */
    .sso-modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.6);
      backdrop-filter: blur(12px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: modalFadeIn 0.3s ease-out;
    }

    .sso-modal-card {
      background: var(--bg-card);
      border: 1px solid var(--glass-border);
      border-radius: 32px;
      padding: 3rem 2.5rem;
      width: 100%;
      max-width: 480px;
      box-shadow: var(--card-shadow);
      position: relative;
      overflow: hidden;
      color: var(--text-main);
      animation: modalSlideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    @keyframes modalFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes modalSlideUp {
      from { transform: translateY(30px) scale(0.95); opacity: 0; }
      to { transform: translateY(0) scale(1); opacity: 1; }
    }

    .sso-modal-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .sso-modal-icon-wrapper {
      width: 64px;
      height: 64px;
      border-radius: 20px;
      background: var(--feature-bg);
      border: 1px solid var(--feature-border);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1rem;
      box-shadow: 0 6px 16px rgba(0,0,0,0.05);
    }

    .sso-modal-title {
      font-size: 1.6rem;
      font-weight: 800;
      letter-spacing: -0.02em;
    }

    .sso-modal-subtitle {
      font-size: 0.95rem;
      color: var(--text-muted);
      margin-top: 0.4rem;
      font-weight: 500;
    }

    .sso-step-indicator {
      display: flex;
      justify-content: center;
      gap: 0.5rem;
      margin-bottom: 2rem;
    }

    .sso-step-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--border-color);
      transition: background 0.3s;
    }

    .sso-step-dot.active {
      background: var(--primary);
      width: 20px;
      border-radius: 4px;
    }

    .sso-pulse-line {
      height: 4px;
      background: linear-gradient(90deg, transparent, var(--primary), transparent);
      background-size: 200% 100%;
      animation: pulseShimmer 1.5s infinite linear;
      border-radius: 2px;
      margin: 1.5rem 0;
    }

    @keyframes pulseShimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }
  `;

  return (
    <div className="login-wrapper">
      <style>{styles}</style>

      <div className="login-container">
        
        {/* Left Branding Panel */}
        <div className="left-panel">
          <div className="pattern-bg"></div>
          
          {/* Animated Cars Background */}
          <div className="animated-cars-bg">
            <div className="road-line" style={{ top: '22%' }}></div>
            <Car size={80} className="bg-car" style={{ top: 'calc(22% - 75px)', animationDuration: '18s', animationDelay: '0s' }} />
            
            <div className="road-line" style={{ top: '55%' }}></div>
            <Car size={120} className="bg-car" style={{ top: 'calc(55% - 110px)', animationDuration: '28s', animationDelay: '4s' }} />
            
            <div className="road-line" style={{ top: '85%' }}></div>
            <Car size={64} className="bg-car" style={{ top: 'calc(85% - 60px)', animationDuration: '14s', animationDelay: '2s' }} />
          </div>
          
          {/* Decorative floating elements */}
          <div className="floating-element" style={{ width: '400px', height: '400px', top: '-15%', right: '-20%', animationDelay: '0s' }}></div>
          <div className="floating-element" style={{ width: '250px', height: '250px', bottom: '5%', left: '-10%', animationDelay: '2s' }}></div>
          
          <div className="brand-content">
            <h1 className="brand-title">POLYCAB<br/>INTER-MOBILITY</h1>
            <p className="brand-subtitle">Smart Employee Transport & Fleet Management Platform</p>
            
            <div className="feature-list">
              <div className="feature-item">
                <Navigation size={28} className="lucide-icon" style={{ color: 'var(--primary)' }} />
                <span style={{ fontWeight: 600, fontSize: '1.05rem' }}>Real-Time Fleet Tracking</span>
              </div>
              <div className="feature-item">
                <User size={28} className="lucide-icon" style={{ color: 'var(--primary)' }} />
                <span style={{ fontWeight: 600, fontSize: '1.05rem' }}>Driver & Route Management</span>
              </div>
              <div className="feature-item">
                <Shield size={28} className="lucide-icon" style={{ color: 'var(--primary)' }} />
                <span style={{ fontWeight: 600, fontSize: '1.05rem' }}>Secure Employee Access</span>
              </div>
              <div className="feature-item">
                <MapPin size={28} className="lucide-icon" style={{ color: 'var(--primary)' }} />
                <span style={{ fontWeight: 600, fontSize: '1.05rem' }}>AI-Powered ETA Optimization</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Right Login Panel */}
        <div className="right-panel">
          <div className={`login-card ${mounted ? 'mounted' : ''}`}>
            
            {mfaRequired ? (
              // MFA OTP Verification View
              <div style={{ animation: 'fade-in 0.4s ease-out forwards' }}>
                <div className="logo-container" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', boxSizing: 'border-box' }}>
                  <Shield size={36} color="white" />
                </div>
                <h2 className="login-title">Security Verification</h2>
                <p className="login-subtitle">
                  We've sent a 6-digit security code to your corporate email. Enter it below to authorize this session.
                </p>

                {devOtp && (
                  <div style={{ background: '#fef3c7', border: '2px solid #fbbf24', borderRadius: '12px', padding: '12px 16px', marginBottom: '1.5rem', textAlign: 'center', animation: 'pulse 2s infinite' }}>
                    <div style={{ fontSize: '0.75rem', color: '#92400e', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>🔑 Development OTP</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#b45309', fontFamily: 'monospace', letterSpacing: '2px' }}>{devOtp}</div>
                    <div style={{ fontSize: '0.7rem', color: '#92400e', marginTop: '6px', fontStyle: 'italic' }}>Visible in console and this box</div>
                  </div>
                )}

                <form onSubmit={handleMfaVerify}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '2rem' }}>
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        id={`otp-input-${idx}`}
                        type="text"
                        pattern="\d*"
                        maxLength={1}
                        className="custom-input"
                        style={{ textAlign: 'center', padding: '0.8rem 0', fontSize: '1.5rem', fontWeight: '800', width: '3.5rem', height: '3.5rem', borderRadius: '12px', background: 'var(--input-bg)' }}
                        value={digit}
                        onChange={(e) => handleOtpChange(e.target.value, idx)}
                        onKeyDown={(e) => handleOtpKeyDown(e, idx)}
                        onPaste={handleOtpPaste}
                        required
                        autoFocus={idx === 0}
                      />
                    ))}
                  </div>

                  {mfaError && (
                    <div style={{ color: '#ef4444', fontSize: '0.85rem', textAlign: 'center', marginBottom: '1.5rem', fontWeight: 600 }}>
                      {mfaError}
                    </div>
                  )}

                  <button type="submit" className="submit-btn" disabled={mfaLoading}>
                    {mfaLoading ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '18px', height: '18px', border: '2.5px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                        Authorizing...
                      </span>
                    ) : (
                      <>
                        <Shield size={20} />
                        Verify Code & Sign In
                      </>
                    )}
                  </button>

                  <button 
                    type="button" 
                    onClick={() => {
                      setMfaRequired(false);
                      setOtpDigits(['', '', '', '', '', '']);
                      setMfaError('');
                    }}
                    className="submit-btn" 
                    style={{ background: 'transparent', color: 'var(--text-muted)', boxShadow: 'none', marginTop: '0.5rem', border: '1.5px solid var(--input-border)' }}
                  >
                    Back to Login
                  </button>
                </form>
              </div>
            ) : isForgotPassword ? (
              // Forgot Password View
              <div style={{ animation: 'fade-in 0.4s ease-out forwards' }}>
                <div className="logo-container">
                  <Lock size={36} color="white" />
                </div>
                <h2 className="login-title">Reset Password</h2>
                <p className="login-subtitle">Enter your email and we'll send a link to reset your password</p>
                
                <form onSubmit={handleResetPassword}>
                  <div className="input-group">
                    <label className="input-label">Corporate Email / Username</label>
                    <div className="input-wrapper">
                      <input 
                        type="text" 
                        className="custom-input" 
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      <Mail size={20} className="input-icon" />
                    </div>
                  </div>
                  
                  <button type="submit" className="submit-btn" style={{ marginTop: '1.5rem' }} disabled={resetLoading}>
                    {resetLoading ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '18px', height: '18px', border: '2.5px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                        Sending Reset Link...
                      </span>
                    ) : (
                      'Send Reset Link'
                    )}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setIsForgotPassword(false)}
                    className="submit-btn" 
                    style={{ background: 'transparent', color: 'var(--text-muted)', boxShadow: 'none', marginTop: '0.5rem', border: '1.5px solid var(--input-border)' }}
                  >
                    Back to Login
                  </button>
                </form>
                <style>{`@keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
              </div>
            ) : (
              // Login View
              <div>
                <div className="logo-container">
                  <Car size={36} color="white" strokeWidth={2.5} />
                </div>
                <h2 className="login-title">Welcome Back</h2>
                <p className="login-subtitle">Sign in to continue to Inter-Mobility Portal</p>
                
                <form onSubmit={handleLogin}>
                  <div className="input-group">
                    <label className="input-label">Employee ID / Username / Email</label>
                    <div className="input-wrapper">
                      <input 
                        type="text" 
                        className="custom-input" 
                        placeholder="e.g. EMP-001 or admin@polygo.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      <User size={20} className="input-icon" />
                    </div>
                  </div>
                  
                  <div className="input-group">
                    <label className="input-label">Password</label>
                    <div className="input-wrapper">
                      <input 
                        type={showPassword ? "text" : "password"}
                        className="custom-input" 
                        placeholder="Enter your secure password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <Lock size={20} className="input-icon" />
                      <button 
                        type="button" 
                        className="eye-btn" 
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </div>
                  
                  <div className="options-row">
                    <label className="checkbox-label">
                      <input 
                        type="checkbox" 
                        className="custom-checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      Remember Me
                    </label>
                    <button 
                      type="button" 
                      className="forgot-link"
                      onClick={() => setIsForgotPassword(true)}
                    >
                      Forgot Password?
                    </button>
                  </div>
                  
                  <button type="submit" className="submit-btn" disabled={loading}>
                    {loading ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '18px', height: '18px', border: '2.5px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                        Authenticating...
                      </span>
                    ) : (
                      <>
                        <Shield size={20} />
                        Secure Sign In
                      </>
                    )}
                  </button>
                </form>

                <div className="sso-divider">
                  <span>Or sign in with Corporate SSO</span>
                </div>

                <div className="sso-buttons-container">
                  <button 
                    type="button" 
                    className="sso-provider-btn google"
                    onClick={() => window.location.href = 'http://localhost:5000/sso/authorize?provider=Google&redirect_uri=http://localhost:5173/sso/callback'}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                    </svg>
                    Google
                  </button>
                  <button 
                    type="button" 
                    className="sso-provider-btn microsoft"
                    onClick={() => window.location.href = 'http://localhost:5000/sso/authorize?provider=Microsoft&redirect_uri=http://localhost:5173/sso/callback'}
                  >
                    <svg viewBox="0 0 23 23" width="16" height="16">
                      <path d="M0 0h10.5v10.5H0z" fill="#f25022"/>
                      <path d="M11.5 0H22v10.5H11.5z" fill="#7fba00"/>
                      <path d="M0 11.5h10.5V22H0z" fill="#00a4ef"/>
                      <path d="M11.5 11.5H22V22H11.5z" fill="#ffb900"/>
                    </svg>
                    Microsoft
                  </button>
                  <button 
                    type="button" 
                    className="sso-provider-btn okta"
                    onClick={() => window.location.href = 'http://localhost:5000/sso/authorize?provider=Okta&redirect_uri=http://localhost:5173/sso/callback'}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3">
                      <circle cx="12" cy="12" r="10" stroke="#007dc1" fill="none" />
                      <circle cx="12" cy="12" r="4" fill="#007dc1" />
                    </svg>
                    Okta
                  </button>
                </div>
                
                <div className="roles-section">
                  <div className="roles-title">Authorized Roles</div>
                  <div className="badges-container">
                    <span className="role-badge badge-admin">ADMIN</span>
                    <span className="role-badge badge-supervisor">SUPERVISOR</span>
                    <span className="role-badge badge-driver">DRIVER</span>
                    <span className="role-badge badge-security">SECURITY</span>
                    <span className="role-badge badge-employee">EMPLOYEE</span>
                  </div>
                </div>
                
                <div className="help-text">
                  Need Help? <a href="#" className="help-link">Contact Administrator</a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Interactive SSO Modal Portal */}
      {ssoProvider && (
        <div className="sso-modal-overlay">
          <div className="sso-modal-card">
            
            {/* Modal Header */}
            <div className="sso-modal-header">
              <div className="sso-modal-icon-wrapper">
                {ssoProvider === 'Google Workspace' && (
                  <svg viewBox="0 0 24 24" width="32" height="32">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                  </svg>
                )}
                {ssoProvider === 'Microsoft Entra ID' && (
                  <svg viewBox="0 0 23 23" width="32" height="32">
                    <path d="M0 0h10.5v10.5H0z" fill="#f25022"/>
                    <path d="M11.5 0H22v10.5H11.5z" fill="#7fba00"/>
                    <path d="M0 11.5h10.5V22H0z" fill="#00a4ef"/>
                    <path d="M11.5 11.5H22V22H11.5z" fill="#ffb900"/>
                  </svg>
                )}
                {ssoProvider === 'Okta SSO' && (
                  <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="3">
                    <circle cx="12" cy="12" r="10" stroke="#007dc1" fill="none" />
                    <circle cx="12" cy="12" r="4" fill="#007dc1" />
                  </svg>
                )}
              </div>
              <h3 className="sso-modal-title">{ssoProvider}</h3>
              <p className="sso-modal-subtitle">Polycab Corporate Federated Identity Portal</p>
            </div>

            {/* Step Indicator */}
            <div className="sso-step-indicator">
              <span className={`sso-step-dot ${ssoStep === 1 ? 'active' : ''}`} />
              <span className={`sso-step-dot ${ssoStep === 2 ? 'active' : ''}`} />
              <span className={`sso-step-dot ${ssoStep === 3 ? 'active' : ''}`} />
            </div>

            {/* Step 1: Input Email */}
            {ssoStep === 1 && (
              <form onSubmit={handleSSOSubmit} style={{ animation: 'fade-in 0.3s ease-out' }}>
                <div className="input-group">
                  <label className="input-label">Corporate Email Address</label>
                  <div className="input-wrapper">
                    <input 
                      required
                      type="email" 
                      className="custom-input" 
                      placeholder="e.g. employee@polycab.com"
                      value={ssoEmail}
                      onChange={(e) => setSsoEmail(e.target.value)}
                    />
                    <Mail size={20} className="input-icon" />
                  </div>
                  {ssoError && (
                    <div style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '0.5rem', fontWeight: 600 }}>
                      {ssoError}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                  <button 
                    type="button" 
                    onClick={() => setSsoProvider(null)}
                    className="submit-btn" 
                    style={{ background: 'transparent', color: 'var(--text-muted)', boxShadow: 'none', border: '1.5px solid var(--input-border)' }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="submit-btn">
                    Connect & Authenticate
                  </button>
                </div>
              </form>
            )}

            {/* Step 2: Connection Shimmer & Loader */}
            {ssoStep === 2 && (
              <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', animation: 'fade-in 0.3s' }}>
                <div className="sso-pulse-line" style={{ width: '100%' }} />
                <div style={{ width: '40px', height: '40px', border: '3.5px solid rgba(16,185,129,0.1)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '1.5rem' }} />
                <p style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '1.05rem', marginBottom: '0.5rem' }}>
                  Establishing secure SSO handshake...
                </p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                  Verifying identity tokens with {ssoProvider} directory services.
                </p>
              </div>
            )}

            {/* Step 3: Success Redirect */}
            {ssoStep === 3 && (
              <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', animation: 'fade-in 0.3s' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#d1fae5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', boxShadow: '0 8px 20px rgba(16,185,129,0.2)' }}>
                  <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <p style={{ fontWeight: 800, color: '#059669', fontSize: '1.25rem', marginBottom: '0.5rem' }}>
                  Identity Handshake Successful!
                </p>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Redirecting to Polycab Mobility Portal...
                </p>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
