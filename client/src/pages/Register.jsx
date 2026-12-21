import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, GraduationCap, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Logo } from '../components/common/UI';
import { FoodImage } from '../components/common/FoodImage';

export default function Register() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    college: 'IIT Bombay',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2) return setError('Please enter your full name.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');

    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        college: form.college,
        password: form.password,
      });
      showToast('Account created! Welcome to CampusBite.');
      navigate('/dashboard');
    } catch (err) {
      setError(err.userMessage || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream grid lg:grid-cols-2">
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <Link to="/">
          <Logo />
        </Link>

        <div className="mx-auto my-8 w-full max-w-md">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">Create Student Account</h1>
          <p className="mt-2 text-sm text-muted">
            Join Meal Circles, submit food preferences, and save on shared delivery fees.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="label">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Kabir Mehta" className="input pl-10" required />
              </div>
            </div>

            <div>
              <label className="label">College Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="kabir@college.ac.in" className="input pl-10" required />
              </div>
            </div>

            <div>
              <label className="label">College Name</label>
              <div className="relative">
                <GraduationCap className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input name="college" value={form.college} onChange={handleChange} placeholder="e.g. IIT Bombay, NIT Surathkal" className="input pl-10" required />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 6 chars" className="input pl-10" required />
                </div>
              </div>
              <div>
                <label className="label">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat password" className="input pl-10" required />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-brand-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        <p className="text-xs text-muted">Passwords are securely hashed with bcrypt and sessions use JWT tokens.</p>
      </div>

      <div className="hidden lg:flex p-6">
        <div className="relative w-full overflow-hidden rounded-[32px] shadow-2xl">
          <FoodImage src="/images/hero-feast.jpg" alt="Group meal spread" className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <h2 className="text-3xl font-extrabold leading-tight">
              Better group meals start with fair splits.
            </h2>
            <p className="mt-2 text-sm text-white/85">
              Set your default budget once and join any friend&apos;s Meal Circle in seconds.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
