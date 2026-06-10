import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Eye, EyeOff, Shield, ShieldAlert, CheckCircle2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isValidating, setIsValidating] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('A valid password reset token is required. Please request a new reset link.');
      setIsValidating(false);
      return;
    }

    const verifyToken = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/auth/verify-reset-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token })
        });
        const data = await response.json();
        if (response.ok && data.success) {
          setEmail(data.email);
        } else {
          setError(data.error || 'The reset link is invalid or has expired. Please request a new one.');
        }
      } catch (err) {
        setError('Could not connect to the authentication server.');
      } finally {
        setIsValidating(false);
      }
    };

    verifyToken();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      toast.error('Please enter both password fields.');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('http://localhost:5000/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setSuccess(true);
        toast.success('Password updated successfully!');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        toast.error(data.error || 'Failed to reset password.');
      }
    } catch (err) {
      toast.error('Unable to reach the auth server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const styles = `
    .reset-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f0fdf4; /* very light green matching Login */
      font-family: 'Segoe UI', system-ui, sans-serif;
      padding: 1.5rem;
      position: relative;
      overflow: hidden;
    }

    .reset-wrapper::before {
      content: '';
      position: absolute;
      width: 500px; height: 500px;
      background: radial-gradient(circle, rgba(16,185,129,0.08) 0%, rgba(255,255,255,0) 70%);
      top: -10%; left: -10%;
      border-radius: 50%;
    }

    .reset-wrapper::after {
      content: '';
      position: absolute;
      width: 500px; height: 500px;
      background: radial-gradient(circle, rgba(52,211,153,0.06) 0%, rgba(255,255,255,0) 70%);
      bottom: -10%; right: -10%;
      border-radius: 50%;
    }

    .reset-card {
      width: 100%;
      max-width: 480px;
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      border: 1px solid rgba(16, 185, 129, 0.15);
      border-radius: 24px;
      padding: 3rem 2.5rem;
      box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.05), 0 0 50px rgba(16, 185, 129, 0.02);
      z-index: 10;
      animation: card-appear 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes card-appear {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .logo-badge {
      width: 64px;
      height: 64px;
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.5rem;
      background: linear-gradient(135deg, #10b981, #34d399);
      box-shadow: 0 10px 25px -5px rgba(16, 185, 129, 0.3);
    }

    .logo-badge.error {
      background: linear-gradient(135deg, #ef4444, #f87171);
      box-shadow: 0 10px 25px -5px rgba(239, 68, 68, 0.3);
    }

    .logo-badge.success {
      background: linear-gradient(135deg, #22c55e, #4ade80);
      box-shadow: 0 10px 25px -5px rgba(34, 197, 94, 0.3);
    }

    .card-title {
      text-align: center;
      font-size: 1.75rem;
      font-weight: 800;
      color: #064e3b;
      margin-bottom: 0.5rem;
      letter-spacing: -0.02em;
    }

    .card-subtitle {
      text-align: center;
      color: #475569;
      margin-bottom: 2.2rem;
      font-size: 0.95rem;
      font-weight: 500;
      line-height: 1.5;
    }

    .email-display {
      background: rgba(16, 185, 129, 0.05);
      border: 1px dashed rgba(16, 185, 129, 0.3);
      padding: 0.75rem 1rem;
      border-radius: 12px;
      color: #065f46;
      font-size: 0.9rem;
      font-weight: 600;
      text-align: center;
      margin-bottom: 2rem;
    }

    .input-group {
      margin-bottom: 1.5rem;
    }

    .input-label {
      display: block;
      font-size: 0.85rem;
      font-weight: 600;
      color: #475569;
      margin-bottom: 0.5rem;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-icon {
      position: absolute;
      left: 1.2rem;
      color: #64748b;
      transition: color 0.3s;
    }

    .custom-input {
      width: 100%;
      padding: 0.95rem 1rem 0.95rem 3rem;
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 14px;
      font-size: 1rem;
      color: #0f172a;
      transition: all 0.3s ease;
      font-weight: 500;
    }

    .custom-input:focus {
      outline: none;
      border-color: #10b981;
      box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.15);
    }

    .custom-input:focus + .input-icon {
      color: #10b981;
    }

    .eye-btn {
      position: absolute;
      right: 1.2rem;
      background: none;
      border: none;
      color: #64748b;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      transition: color 0.3s;
    }

    .eye-btn:hover { color: #10b981; }

    .submit-btn {
      width: 100%;
      padding: 1.1rem;
      background: linear-gradient(135deg, #10b981, #059669);
      color: white;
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
      margin-top: 2rem;
    }

    .submit-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 25px rgba(16, 185, 129, 0.35);
    }

    .submit-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
      transform: none;
    }

    .back-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      margin-top: 1.5rem;
      color: #10b981;
      font-weight: 700;
      text-decoration: none;
      font-size: 0.95rem;
      cursor: pointer;
      transition: all 0.3s;
      width: 100%;
      text-align: center;
    }

    .back-btn:hover {
      color: #059669;
    }

    .pulse-container {
      margin-bottom: 2rem;
      text-align: center;
    }

    .pulse-spinner {
      width: 50px; height: 50px;
      border: 3.5px solid rgba(16,185,129,0.1);
      border-top-color: #10b981;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    .req-list {
      margin-top: 1.5rem;
      font-size: 0.8rem;
      color: #64748b;
      list-style-type: none;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    .req-item {
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }
  `;

  return (
    <div className="reset-wrapper">
      <style>{styles}</style>
      <div className="reset-card">
        {isValidating ? (
          // Loading validation view
          <div style={{ animation: 'fade-in 0.3s' }}>
            <div className="pulse-container">
              <div className="pulse-spinner" />
            </div>
            <h2 className="card-title" style={{ fontSize: '1.4rem' }}>Validating Token</h2>
            <p className="card-subtitle" style={{ marginBottom: 0 }}>
              Checking secure token authenticity with directory services...
            </p>
          </div>
        ) : error ? (
          // Error View
          <div style={{ textAlign: 'center', animation: 'fade-in 0.3s' }}>
            <div className="logo-badge error">
              <ShieldAlert size={32} color="white" />
            </div>
            <h2 className="card-title">Link Invalid</h2>
            <p className="card-subtitle">{error}</p>
            <button onClick={() => navigate('/login')} className="submit-btn" style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', boxShadow: '0 8px 20px rgba(239, 68, 68, 0.25)' }}>
              Back to Login Screen
            </button>
          </div>
        ) : success ? (
          // Success Redirect View
          <div style={{ textAlign: 'center', animation: 'fade-in 0.3s' }}>
            <div className="logo-badge success">
              <CheckCircle2 size={32} color="white" />
            </div>
            <h2 className="card-title" style={{ color: '#16a34a' }}>Password Updated!</h2>
            <p className="card-subtitle">
              Your corporate credential database has been securely updated. Redirecting to Login Portal...
            </p>
            <div className="pulse-container">
              <div style={{ width: '32px', height: '32px', border: '3px solid rgba(34,197,94,0.1)', borderTopColor: '#22c55e', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }} />
            </div>
          </div>
        ) : (
          // Enter New Password Form
          <div style={{ animation: 'fade-in 0.3s' }}>
            <div className="logo-badge">
              <Lock size={32} color="white" />
            </div>
            <h2 className="card-title">Setup New Password</h2>
            <p className="card-subtitle">Secure your PolyGo corporate transportation profile</p>

            <div className="email-display">
              Resetting for: {email}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label className="input-label">New Password</label>
                <div className="input-wrapper">
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    className="custom-input"
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <Lock size={18} className="input-icon" />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Confirm New Password</label>
                <div className="input-wrapper">
                  <input
                    required
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="custom-input"
                    placeholder="Repeat your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <Lock size={18} className="input-icon" />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <ul className="req-list">
                <li className="req-item">
                  <CheckCircle2 size={12} color={password.length >= 6 ? '#10b981' : '#94a3b8'} />
                  At least 6 characters
                </li>
                <li className="req-item">
                  <CheckCircle2 size={12} color={password && password === confirmPassword ? '#10b981' : '#94a3b8'} />
                  Passwords must match
                </li>
              </ul>

              <button type="submit" className="submit-btn" disabled={isSubmitting}>
                {isSubmitting ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '18px', height: '18px', border: '2.5px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                    Saving changes...
                  </span>
                ) : (
                  <>
                    <span>Confirm Security Credentials</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <div className="back-btn" onClick={() => navigate('/login')}>
                Back to Login
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
