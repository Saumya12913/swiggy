import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound, ArrowRight, Loader2, Users } from 'lucide-react';
import { useCircle } from '../context/CircleContext';
import { useToast } from '../context/ToastContext';
import { groupService } from '../services';
import { formatINR } from '../utils/format';

export default function JoinCircle() {
  const [params] = useSearchParams();
  const [code, setCode] = useState(params.get('code') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { discoverable, refreshCircles, selectCircle } = useCircle();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleJoin = async (e, overrideCode) => {
    if (e) e.preventDefault();
    const target = (overrideCode || code).trim().toUpperCase();
    if (!target) return setError('Please enter a join code.');

    setError('');
    setLoading(true);
    try {
      const res = await groupService.join(target);
      await refreshCircles();
      selectCircle(res.group.id);
      showToast(res.message || `Joined ${res.group.name}!`);
      navigate(`/circles/${res.group.id}`);
    } catch (err) {
      if (err?.response?.data?.alreadyMember && err?.response?.data?.group) {
        const grp = err.response.data.group;
        selectCircle(grp.id);
        showToast('You are already in this circle — opening room!', 'info');
        navigate(`/circles/${grp.id}`);
      } else {
        setError(err.userMessage || 'Invalid join code.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="card p-7">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
          <KeyRound className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-ink">Join a Meal Circle</h1>
        <p className="mt-1 text-sm text-muted">
          Enter the unique join code shared by your friend (for example, <strong>CB-EXAM26</strong>).
        </p>

        <form onSubmit={handleJoin} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="label">Join Code</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="CB-XXXXXX"
              className="input text-center text-lg font-extrabold tracking-widest uppercase"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Join Meal Circle
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>

      {discoverable.length > 0 && (
        <div className="card p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-extrabold text-ink">
            <Users className="h-4 w-4 text-brand-500" />
            Available Campus Circles
          </div>
          <div className="space-y-2.5">
            {discoverable.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#F1EAE4] bg-cream/60 p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">{d.name}</p>
                  <p className="text-xs text-muted">
                    {d.mealType} · {d.memberCount}/{d.maxParticipants} · {formatINR(d.budgetPerPerson)}/person
                  </p>
                </div>
                <button
                  onClick={() => handleJoin(null, d.joinCode)}
                  disabled={loading}
                  className="btn-secondary py-1.5 px-3 text-xs shrink-0"
                >
                  Join {d.joinCode}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
