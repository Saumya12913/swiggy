import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Logo, DemoBanner } from '../components/common/UI';
import { FoodImage } from '../components/common/FoodImage';

const DEMO_USERS = [
  { name: 'Aarav Sharma', email: 'aarav@iitb.ac.in', tag: 'Admin · Both' },
  { name: 'Priya Nair', email: 'priya@iitb.ac.in', tag: 'Pure Veg' },
  { name: 'Rohan Verma', email: 'rohan@iitb.ac.in', tag: 'Non-Veg' },
  { name: 'Ananya Iyer', email: 'ananya@iitb.ac.in', tag: 'Veg · Allergy' },
];

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please enter both your email and password.');
      return;
    }
    setLoading(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.userMessage || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail) => {
    setError('');
    setEmail(demoEmail);
    setPassword('campus123');
    setLoading(true);
    try {
      const user = await login(demoEmail, 'campus123');
      showToast(`Signed in as ${user.name} (Demo Account)`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.userMessage || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream grid lg:grid-cols-2">
      {/* Left Form Panel */}
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <Link to="/">
            <Logo />
          </Link>
          <DemoBanner compact />
        </div>

        <div className="mx-auto my-8 w-full max-w-md">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">Welcome back!</h1>
          <p className="mt-2 text-sm text-muted">
            Sign in to coordinate your campus Meal Circles and split group orders.
          </p>

          {/* 1-Click Judge Demo Access */}
          <div className="mt-6 rounded-2xl border border-brand-200 bg-brand-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-700">
              <Sparkles className="h-4 w-4" />
              <span>1-Click Hackathon Demo Login (password: campus123)</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {DEMO_USERS.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin(d.email)}
                  className="rounded-xl border border-brand-200 bg-white px-3 py-2 text-left transition-all hover:border-brand-400 hover:shadow-sm disabled:opacity-60"
                >
                  <p className="text-xs font-bold text-ink truncate">{d.name}</p>
                  <p className="text-[10px] font-medium text-muted">{d.tag}</p>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="label">College Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.ac.in"
                  className="input pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0">Password</label>
                <Link to="/forgot-password" className="text-xs font-semibold text-brand-600 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input pl-10"
                  required
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            New to CampusBite?{' '}
            <Link to="/register" className="font-bold text-brand-600 hover:underline">
              Create an account
            </Link>
          </p>
        </div>

        <p className="text-xs text-muted">
          Tip: Open a second browser tab with Priya or Rohan to simulate a live multi-student Meal Circle!
        </p>
      </div>

      {/* Right Visual Panel */}
      <div className="hidden lg:flex relative p-6">
        <div className="relative w-full overflow-hidden rounded-[32px] shadow-2xl">
          <FoodImage
            src="/images/hero-feast.jpg"
            alt="Campus group dining"
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <span className="inline-block rounded-full bg-brand-500 px-3 py-1 text-xs font-bold">
              Smart Group Food Assistant
            </span>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight">
              One group. Different preferences. One affordable food plan.
            </h2>
            <p className="mt-2 text-sm text-white/85">
              Coordinate budgets, avoid dietary conflicts, and split delivery charges automatically.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
