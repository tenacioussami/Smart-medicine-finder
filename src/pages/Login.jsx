import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Pill, Mail, Lock, AlertCircle, Loader2, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSetupDone, seedDemoAccounts } from '../api/seedAuth';

const DEMO = [
  { role: 'Admin',    email: 'admin@medicinefinder.com',    password: 'admin123', color: 'bg-red-50 border-red-200 text-red-700' },
  { role: 'Pharmacy', email: 'pharmacy@medicinefinder.com', password: 'pharm123', color: 'bg-teal-50 border-teal-200 text-teal-700' },
  { role: 'Consumer', email: 'consumer@example.com',        password: 'pass123',  color: 'bg-blue-50 border-blue-200 text-blue-700' },
];

const Login = () => {
  const [form, setForm]         = useState({ email: '', password: '', remember: false });
  const [showPw, setShowPw]     = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  // Setup state
  const [setupNeeded,   setSetupNeeded]   = useState(false);
  const [setupRunning,  setSetupRunning]  = useState(false);
  const [setupProgress, setSetupProgress] = useState('');
  const [setupDone,     setSetupDone]     = useState(false);

  const { login } = useAuth();
  const navigate  = useNavigate();

  // On mount: check if demo accounts exist
  useEffect(() => {
    isSetupDone().then(done => {
      if (!done) setSetupNeeded(true);
    });
  }, []);

  // Auto-run setup silently in background
  useEffect(() => {
    if (!setupNeeded) return;
    setSetupRunning(true);
    seedDemoAccounts((msg) => setSetupProgress(msg))
      .then(() => {
        setSetupRunning(false);
        setSetupNeeded(false);
        setSetupDone(true);
        // Hide success message after 3s
        setTimeout(() => setSetupDone(false), 3000);
      })
      .catch(() => {
        setSetupRunning(false);
        setSetupNeeded(false);
      });
  }, [setupNeeded]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email)    return setError('Email is required');
    if (!form.password) return setError('Password is required');
    setLoading(true);
    const result = await login(form.email, form.password);
    if (result.success) {
      if (result.role === 'Admin')         navigate('/admin');
      else if (result.role === 'Pharmacy') navigate('/pharmacy/dashboard');
      else                                 navigate('/');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const fillDemo = (d) => setForm(f => ({ ...f, email: d.email, password: d.password }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-teal-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-600 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Pill className="w-6 h-6 text-white" />
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
          <p className="text-gray-500 mt-1 text-sm">Sign in to Smart Medicine Finder</p>
        </div>

        {/* Setup status banner */}
        {setupRunning && (
          <div className="mb-4 flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>{setupProgress || 'Setting up demo accounts…'}</span>
          </div>
        )}
        {setupDone && (
          <div className="mb-4 flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>Demo accounts ready! Click a role below to fill credentials.</span>
          </div>
        )}

        {/* Demo credentials */}
        <div className="mb-5">
          <p className="text-xs text-gray-500 mb-2 text-center font-medium">Demo accounts — click to fill:</p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO.map(d => (
              <button key={d.role} onClick={() => fillDemo(d)}
                disabled={setupRunning}
                className={`text-xs font-semibold px-2 py-2 rounded-xl border transition-colors hover:opacity-80 disabled:opacity-40 ${d.color}`}>
                {d.role}
              </button>
            ))}
          </div>
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="card space-y-4" noValidate>
          {error && (
            <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2.5 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input id="login-email" type="email" autoComplete="email"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com" className="input-field pl-10" />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input id="login-password" type={showPw ? 'text' : 'password'} autoComplete="current-password"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••" className="input-field pl-10 pr-10" />
              <button type="button" onClick={() => setShowPw(!showPw)} tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.remember}
                onChange={e => setForm({ ...form, remember: e.target.checked })}
                className="w-4 h-4 accent-primary-600" />
              <span className="text-sm text-gray-600">Remember me</span>
            </label>
            <Link to="#" className="text-sm text-primary-600 hover:text-primary-700 font-medium">Forgot password?</Link>
          </div>

          <button type="submit" disabled={loading || setupRunning}
            className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? 'Signing in…' : setupRunning ? 'Please wait…' : 'Sign In'}
          </button>

          <p className="text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-600 hover:text-primary-700 font-medium">Create account</Link>
          </p>
          <p className="text-center text-sm text-gray-600">
            Are you a pharmacy?{' '}
            <Link to="/pharmacy/register" className="text-teal-600 hover:text-teal-700 font-medium">Register pharmacy</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
