import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Logo } from '../components/common/UI';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-8">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>

        {sent ? (
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-extrabold text-ink">Reset link simulated</h1>
            <p className="mt-2 text-sm text-muted">
              In this demo environment, no external email was sent to <strong>{email}</strong>. You can sign in directly using demo password <code>campus123</code>.
            </p>
            <Link to="/login" className="btn-primary mt-6 w-full">
              Back to Login
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-extrabold text-ink text-center">Reset password</h1>
            <p className="mt-2 text-center text-sm text-muted">
              Enter your college email to receive password reset instructions.
            </p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
              <button type="submit" className="btn-primary w-full">
                Send Reset Instructions
              </button>
            </form>
            <Link to="/login" className="mt-5 flex items-center justify-center gap-1.5 text-sm font-semibold text-muted hover:text-brand-600">
              <ArrowLeft className="h-4 w-4" />
              Back to Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
