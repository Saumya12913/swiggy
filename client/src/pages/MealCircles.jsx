import { Link, useNavigate } from 'react-router-dom';
import { Plus, KeyRound, Users, Copy, ArrowRight, UtensilsCrossed } from 'lucide-react';
import { useCircle } from '../context/CircleContext';
import { useToast } from '../context/ToastContext';
import { formatINR, STATUS_COLORS, getInitials } from '../utils/format';
import { EmptyState } from '../components/common/UI';

export default function MealCircles() {
  const { circles, discoverable, selectCircle, activeCircleId } = useCircle();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const copyCode = (e, code) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard?.writeText(code);
    showToast(`Copied join code ${code}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Meal Circles</h1>
          <p className="text-sm text-muted">
            Coordinate preferences, budgets, and shared carts with your hostel group.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/circles/join" className="btn-secondary">
            <KeyRound className="h-4 w-4" />
            Join with Code
          </Link>
          <Link to="/circles/create" className="btn-primary">
            <Plus className="h-4 w-4" />
            Create Meal Circle
          </Link>
        </div>
      </div>

      {circles.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Meal Circles yet"
          description="Create a new circle for your hostel dinner or join a friend's group using their shareable join code."
          action={
            <div className="flex gap-3">
              <Link to="/circles/create" className="btn-primary">Create Circle</Link>
              <Link to="/circles/join" className="btn-secondary">Join with Code</Link>
            </div>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {circles.map((c) => {
            const isSelected = c.id === activeCircleId;
            return (
              <div
                key={c.id}
                onClick={() => {
                  selectCircle(c.id);
                  navigate(`/circles/${c.id}`);
                }}
                className={`card-hover cursor-pointer p-5 flex flex-col ${
                  isSelected ? 'ring-2 ring-brand-400 border-brand-300' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-base font-extrabold text-ink">{c.name}</h2>
                      {isSelected && (
                        <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {c.college} · {c.mealType} · {c.deliveryType}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                      STATUS_COLORS[c.status] || 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex -space-x-2">
                    {(c.members || []).slice(0, 5).map((m) => (
                      <div
                        key={m.userId}
                        title={m.name}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold text-white ring-2 ring-white"
                        style={{ backgroundColor: m.avatarColor || '#FC8019' }}
                      >
                        {getInitials(m.name)}
                      </div>
                    ))}
                    {(c.members?.length || 0) > 5 && (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cream text-[10px] font-bold text-ink ring-2 ring-white">
                        +{c.members.length - 5}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => copyCode(e, c.joinCode)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700 hover:bg-brand-100"
                    >
                      <span>{c.joinCode}</span>
                      <Copy className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#F1EAE4] pt-3 text-xs">
                  <span className="font-semibold text-muted">
                    Budget: <strong className="text-ink">{formatINR(c.budgetPerPerson)}/person</strong> · Group{' '}
                    <strong className="text-emerald-700">
                      {formatINR(c.budgetPerPerson * Math.max(1, c.members?.length || 1))}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-brand-600">
                    Open Room <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {discoverable.length > 0 && (
        <section className="card p-5">
          <div className="mb-3 flex items-center gap-2">
            <UtensilsCrossed className="h-4 w-4 text-brand-500" />
            <h2 className="text-base font-extrabold text-ink">Open Campus Circles You Can Join</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {discoverable.map((d) => (
              <div key={d.id} className="flex items-center justify-between rounded-2xl border border-[#F1EAE4] bg-cream/60 p-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">{d.name}</p>
                  <p className="text-xs text-muted">
                    {d.mealType} · {d.memberCount}/{d.maxParticipants} joined · {formatINR(d.budgetPerPerson)}/person
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/circles/join?code=${encodeURIComponent(d.joinCode)}`)}
                  className="btn-secondary py-1.5 px-3 text-xs shrink-0"
                >
                  Join {d.joinCode}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
