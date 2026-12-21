import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Server, Database, Sparkles, RefreshCw, LogOut, Loader2, CheckCircle2, FlaskConical } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCircle } from '../context/CircleContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services';

export default function Settings() {
  const { systemStatus, refreshSystemStatus, logout } = useAuth();
  const { refreshCircles } = useCircle();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPwd, setSavingPwd] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) return showToast('New password must be at least 6 characters.', 'error');
    if (passwords.newPassword !== passwords.confirmPassword) return showToast('Passwords do not match.', 'error');

    setSavingPwd(true);
    try {
      await authService.updateProfile({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated successfully!');
    } catch (err) {
      showToast(err.userMessage || 'Could not update password', 'error');
    } finally {
      setSavingPwd(false);
    }
  };

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await authService.resetDemo();
      await refreshCircles();
      await refreshSystemStatus();
      showToast('Demo dataset reset cleanly!');
    } catch (err) {
      showToast(err.userMessage || 'Could not reset demo data', 'error');
    } finally {
      setResetting(false);
    }
  };

  const mcpConnected = systemStatus?.swiggyMcp?.connected;
  const dbConnected = systemStatus?.database?.connected;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Settings & Integration Status</h1>
        <p className="text-sm text-muted">
          Inspect live vs demo integrations, manage security, or reset hackathon demo data.
        </p>
      </div>

      {/* System Integration Status Card */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
            <Server className="h-4 w-4 text-brand-500" />
            Platform Integration Status
          </h2>
          <button onClick={refreshSystemStatus} className="btn-ghost text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#F1EAE4] bg-cream p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5" /> Database
              </span>
              {dbConnected ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <FlaskConical className="h-4 w-4 text-amber-600" />
              )}
            </div>
            <p className="mt-2 text-sm font-extrabold text-ink">
              {dbConnected ? 'MongoDB Live' : 'In-Memory Demo'}
            </p>
            <p className="text-[11px] text-muted mt-0.5">
              {dbConnected ? 'Persisting via Mongoose' : 'Start mongod to persist'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#F1EAE4] bg-cream p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted">Swiggy MCP</span>
              {mcpConnected ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <FlaskConical className="h-4 w-4 text-amber-600" />
              )}
            </div>
            <p className="mt-2 text-sm font-extrabold text-ink">
              {mcpConnected ? 'Connected' : 'Demo Mode'}
            </p>
            <p className="text-[11px] text-muted mt-0.5">
              {systemStatus?.swiggyMcp?.reason || 'Uses local demo catalog'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#F1EAE4] bg-cream p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" /> Matcher
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-sm font-extrabold text-ink">Rule-Based</p>
            <p className="text-[11px] text-muted mt-0.5">Transparent compatibility engine</p>
          </div>
        </div>

        {/* MCP Capabilities List */}
        {systemStatus?.swiggyMcp?.capabilities && (
          <div className="pt-2">
            <p className="text-xs font-bold uppercase tracking-wide text-muted mb-2">
              Swiggy MCP Service Capability Map
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {systemStatus.swiggyMcp.capabilities.map((cap) => (
                <div key={cap.name} className="flex items-center justify-between rounded-xl border border-[#F1EAE4] px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-mono font-bold text-ink truncate">{cap.name}</p>
                    <p className="text-[10px] text-muted">{cap.description}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      cap.status === 'available'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {cap.status === 'available' ? 'Live' : 'Demo'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Password Update */}
      <form onSubmit={handlePasswordChange} className="card p-6 space-y-4">
        <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
          <Lock className="h-4 w-4 text-brand-500" /> Change Password
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="password"
            placeholder="Current password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            className="input"
            required
          />
          <input
            type="password"
            placeholder="New password"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            className="input"
            required
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={passwords.confirmPassword}
            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
            className="input"
            required
          />
        </div>
        <button type="submit" disabled={savingPwd} className="btn-primary py-2 text-xs">
          {savingPwd && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Update Password
        </button>
      </form>

      {/* Demo Controls & Sign Out */}
      <div className="card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-extrabold text-ink">Hackathon Demo Controls</h2>
          <p className="text-xs text-muted">Restore the default Meal Circles, carts, and sample orders.</p>
        </div>
        <div className="flex gap-2.5">
          <button onClick={handleResetDemo} disabled={resetting} className="btn-secondary py-2 text-xs">
            <RefreshCw className={`h-3.5 w-3.5 ${resetting ? 'animate-spin' : ''}`} />
            Reset Demo Data
          </button>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </div>
    </div>
  );
}
