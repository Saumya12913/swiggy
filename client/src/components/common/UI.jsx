import { FlaskConical, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const DemoBanner = ({ compact = false }) => {
  const { systemStatus } = useAuth();
  const isLive = systemStatus?.swiggyMcp?.connected;

  if (isLive) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ${compact ? 'text-[11px]' : ''}`}
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        <span>Swiggy MCP Live</span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-semibold text-amber-800 ${
        compact ? 'text-[11px]' : 'text-xs'
      }`}
      title="Swiggy MCP credentials are not configured in this environment. Using local demo data."
    >
      <FlaskConical className="h-3.5 w-3.5 shrink-0 text-amber-600" />
      <span>DEMO DATA – Not live Swiggy information</span>
    </div>
  );
};

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="card flex flex-col items-center justify-center px-6 py-12 text-center">
    {Icon && (
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
        <Icon className="h-7 w-7" />
      </div>
    )}
    <h3 className="text-base font-bold text-ink">{title}</h3>
    {description && <p className="mt-1 max-w-md text-sm text-muted">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const LoadingGrid = ({ count = 6, height = 'h-64' }) => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className={`card ${height} animate-pulse bg-white/80 p-4`}>
        <div className="h-32 w-full rounded-xl bg-[#F2EAE2]" />
        <div className="mt-4 h-4 w-3/4 rounded bg-[#F2EAE2]" />
        <div className="mt-2 h-3 w-1/2 rounded bg-[#F2EAE2]" />
        <div className="mt-4 h-8 w-full rounded-xl bg-[#F2EAE2]" />
      </div>
    ))}
  </div>
);

export const Logo = ({ dark = false, compact = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-sm">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 11h18" />
        <path d="M5 11a7 7 0 0 0 14 0" />
        <path d="M8 7c0-1.5 1-2 1-3" />
        <path d="M12 7c0-1.5 1-2 1-3" />
        <path d="M16 7c0-1.5 1-2 1-3" />
        <path d="M9 19h6" />
      </svg>
    </div>
    {!compact && (
      <div className="leading-none">
        <span className={`text-lg font-extrabold tracking-tight ${dark ? 'text-white' : 'text-ink'}`}>
          Campus<span className="text-brand-500">Bite</span>
        </span>
        <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted mt-0.5">
          Meal Circles
        </span>
      </div>
    )}
  </div>
);

export const Modal = ({ open, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`relative z-10 w-full ${maxWidth} rounded-3xl bg-white p-6 shadow-2xl border border-[#F1EAE4] max-h-[90vh] overflow-y-auto`}>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-ink">{title}</h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-cream text-muted hover:bg-brand-50 hover:text-brand-600 transition-colors"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
