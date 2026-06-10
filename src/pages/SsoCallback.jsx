import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, ShieldAlert, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SsoCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { ssoLogin } = useAuth();
  
  const email = searchParams.get('email');
  const provider = searchParams.get('provider');
  
  const [status, setStatus] = useState('authenticating'); // 'authenticating', 'success', 'error'
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!email || !provider) {
      toast.error('SSO Authentication failed: Missing parameters.');
      navigate('/login');
      return;
    }

    const authenticateFederatedSession = async () => {
      try {
        const result = await ssoLogin(email, provider);
        if (result.success) {
          setStatus('success');
          toast.success(result.provisioned ? 'SSO Profile Auto-Provisioned!' : 'SSO Sign In Complete!');
          setTimeout(() => {
            navigate('/');
          }, 1500);
        } else {
          setErrorMsg(result.error || 'Enterprise auth validation failed.');
          setStatus('error');
          toast.error(result.error || 'Federated verification failed.');
        }
      } catch (err) {
        setErrorMsg('Stateless SSO gateway connection timed out.');
        setStatus('error');
        toast.error('Identity Provider connection failed.');
      }
    };

    // Simulate small network delay for realistic enterprise feel
    const delay = setTimeout(() => {
      authenticateFederatedSession();
    }, 1200);

    return () => clearTimeout(delay);
  }, [email, provider, navigate, ssoLogin]);

  const styles = `
    .sso-callback-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f0fdf4; /* corporate light green theme */
      font-family: 'Segoe UI', system-ui, sans-serif;
      padding: 1.5rem;
      position: relative;
      overflow: hidden;
    }

    .sso-callback-wrapper::before {
      content: '';
      position: absolute;
      width: 450px; height: 450px;
      background: radial-gradient(circle, rgba(16, 185, 129, 0.06) 0%, rgba(255, 255, 255, 0) 70%);
      top: -5%; left: -5%;
      border-radius: 50%;
    }

    .sso-callback-card {
      width: 100%;
      max-width: 460px;
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(16, 185, 129, 0.15);
      border-radius: 24px;
      padding: 3rem 2rem;
      box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.05);
      z-index: 10;
      text-align: center;
      animation: appear 0.4s ease-out forwards;
    }

    @keyframes appear {
      from { opacity: 0; transform: translateY(15px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .icon-badge {
      width: 60px;
      height: 60px;
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.5rem;
      background: linear-gradient(135deg, #10b981, #059669);
      box-shadow: 0 8px 20px -4px rgba(16, 185, 129, 0.25);
    }

    .icon-badge.error {
      background: linear-gradient(135deg, #ef4444, #b91c1c);
      box-shadow: 0 8px 20px -4px rgba(239, 68, 68, 0.25);
    }

    .icon-badge.success {
      background: linear-gradient(135deg, #22c55e, #15803d);
      box-shadow: 0 8px 20px -4px rgba(34, 197, 94, 0.25);
    }

    .title {
      font-size: 1.5rem;
      font-weight: 800;
      color: #064e3b;
      margin-bottom: 0.5rem;
      letter-spacing: -0.02em;
    }

    .subtitle {
      font-size: 0.9rem;
      color: #475569;
      margin-bottom: 2rem;
      font-weight: 500;
      line-height: 1.5;
    }

    .pulse-line {
      height: 4px;
      background: linear-gradient(90deg, transparent, #10b981, transparent);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite linear;
      border-radius: 2px;
      margin-bottom: 2rem;
    }

    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }

    .spinner {
      width: 36px;
      height: 36px;
      border: 3.5px solid rgba(16, 185, 129, 0.1);
      border-top-color: #10b981;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    .identity-pill {
      background: #f1f5f9;
      border: 1px solid #e2e8f0;
      padding: 0.5rem 1rem;
      border-radius: 99px;
      font-size: 0.85rem;
      color: #334155;
      font-weight: 600;
      display: inline-block;
      margin-bottom: 1.5rem;
    }

    .btn {
      width: 100%;
      padding: 1rem;
      background: #064e3b;
      color: white;
      border: none;
      border-radius: 12px;
      font-weight: 700;
      font-size: 0.95rem;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(6, 78, 59, 0.15);
      transition: all 0.3s;
    }

    .btn:hover { background: #043f30; transform: translateY(-1px); }
  `;

  return (
    <div className="sso-callback-wrapper">
      <style>{styles}</style>
      <div className="sso-callback-card">
        {status === 'authenticating' && (
          <div style={{ animation: 'fade-in 0.3s' }}>
            <div className="icon-badge">
              <Shield size={30} color="white" />
            </div>
            <h2 className="title">Federated SSO Authentication</h2>
            <p className="subtitle">
              Securing connection and verifying enterprise credentials with <strong>{provider}</strong>...
            </p>
            <div className="spinner" />
            <div className="pulse-line" />
            {email && <div className="identity-pill">{email}</div>}
          </div>
        )}

        {status === 'success' && (
          <div style={{ animation: 'fade-in 0.3s' }}>
            <div className="icon-badge success">
              <CheckCircle2 size={30} color="white" />
            </div>
            <h2 className="title" style={{ color: '#15803d' }}>Access Authorized!</h2>
            <p className="subtitle">
              Single Sign-On federation handshake successful. Logging into corporate dashboard...
            </p>
            <div className="spinner" style={{ borderTopColor: '#22c55e' }} />
          </div>
        )}

        {status === 'error' && (
          <div style={{ animation: 'fade-in 0.3s' }}>
            <div className="icon-badge error">
              <ShieldAlert size={30} color="white" />
            </div>
            <h2 className="title" style={{ color: '#b91c1c' }}>Federation Refused</h2>
            <p className="subtitle">
              {errorMsg || 'Federated verification failed. Could not validate authorization tokens.'}
            </p>
            <button onClick={() => navigate('/login')} className="btn">
              Return to Login Portal
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
