import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Car, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address.');
      return;
    }
    toast.success('Password reset link has been sent to your email.');
    setIsForgotPassword(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Please enter both email and password.');
      return;
    }

    setLoading(true);
    
    // We can allow either email or username login since the backend supports both
    const result = await login(email, password);
    
    setLoading(false);

    if (result.success) {
      toast.success(`Logged in successfully!`);
      // It will auto redirect because ProtectedRoute will pass, but let's force navigate
      navigate('/'); 
    } else {
      toast.error(result.error || 'Login failed. Invalid credentials.');
    }
  };

  if (isForgotPassword) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center animate-fade-in p-4">
        <div className="glass-panel w-full max-w-md p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 opacity-10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3"></div>
          
          <div className="text-center mb-8 relative z-10">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--primary)' }}>
              <Lock size={32} color="white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">Reset Password</h1>
            <p className="text-slate-500 mt-2">Enter your email and we'll send a link to reset your password.</p>
          </div>

          <form onSubmit={handleResetPassword} className="flex flex-col gap-5 relative z-10">
            <div className="form-group mb-0">
              <label className="form-label flex items-center gap-2 text-slate-600 font-semibold mb-2">
                <Mail size={16} /> Corporate Email / Username
              </label>
              <input 
                type="text" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input bg-slate-50 border border-slate-200 py-3 px-4 w-full rounded-xl focus:bg-white" 
                placeholder="Enter your email"
              />
            </div>
            
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl mt-2 transition-colors shadow-md">
              Send Reset Link
            </button>
            <button 
              type="button" 
              onClick={() => setIsForgotPassword(false)} 
              className="text-slate-500 hover:text-slate-800 font-semibold py-2 text-sm mt-2 transition-colors"
            >
              Back to Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center animate-fade-in p-4">
      <div className="glass-panel w-full max-w-md p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 opacity-10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-amber-500 opacity-10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/3"></div>
        
        <div className="text-center mb-8 relative z-10">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--primary)' }}>
            <Car size={32} color="white" />
          </div>
          <h1 className="text-3xl font-bold text-gradient">Welcome Back</h1>
          <p className="text-slate-500 mt-2">Sign in to the Inter-Mobility portal</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-5 relative z-10">
          <div className="form-group mb-0">
            <label className="form-label flex items-center gap-2 text-slate-600 font-semibold mb-2">
              <Mail size={16} /> Username or Email
            </label>
            <input 
              type="text" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="glass-input bg-slate-50 border border-slate-200 py-3 px-4 w-full rounded-xl focus:bg-white transition-all" 
              placeholder="e.g. EMP-001 or admin@polygo.com"
            />
          </div>
          
          <div className="form-group mb-0">
            <label className="form-label flex items-center justify-between text-slate-600 font-semibold mb-2">
              <span className="flex items-center gap-2"><Lock size={16} /> Password</span>
              <button 
                type="button" 
                onClick={() => setIsForgotPassword(true)}
                className="text-blue-600 hover:text-blue-800 text-sm font-semibold hover:underline"
              >
                Forgot Password?
              </button>
            </label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="glass-input bg-slate-50 border border-slate-200 py-3 px-4 w-full rounded-xl focus:bg-white transition-all" 
              placeholder="Enter your secure password"
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="bg-slate-800 hover:bg-black text-white font-bold py-3.5 rounded-xl mt-4 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Secure Sign In'}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-slate-400 font-medium relative z-10">
          Internal PolyGo Fleet Management System
          <div className="mt-1">Authorized Personnel Only</div>
        </div>
      </div>
    </div>
  );
}
