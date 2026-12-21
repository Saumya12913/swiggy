import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Check, ArrowRight, Users, Loader2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCircle } from '../context/CircleContext';
import { useToast } from '../context/ToastContext';
import { groupService } from '../services';
import { formatINR } from '../utils/format';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];
const FOOD_PREFS = ['Veg', 'Non-Veg', 'Both'];
const RESTRICTIONS = ['Peanut Allergy', 'No Mushroom', 'Lactose Intolerant', 'Gluten Free', 'No Onion-Garlic Preferred'];

export default function CreateCircle() {
  const { user } = useAuth();
  const { refreshCircles, selectCircle } = useCircle();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    college: user?.college || 'IIT Bombay',
    hostelAddress: user?.hostel || 'Hostel 4, Main Lounge',
    maxParticipants: 4,
    budgetPerPerson: user?.defaultBudget || 220,
    mealType: 'Dinner',
    foodPreference: 'Both',
    dietaryRestrictions: [],
    deliveryType: 'Delivery',
  });
  const [creating, setCreating] = useState(false);
  const [createdGroup, setCreatedGroup] = useState(null);
  const [copied, setCopied] = useState(false);

  const toggleRestriction = (r) => {
    setForm((prev) => ({
      ...prev,
      dietaryRestrictions: prev.dietaryRestrictions.includes(r)
        ? prev.dietaryRestrictions.filter((x) => x !== r)
        : [...prev.dietaryRestrictions, r],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      showToast('Please give your Meal Circle a name.', 'error');
      return;
    }
    setCreating(true);
    try {
      const res = await groupService.create(form);
      await refreshCircles();
      selectCircle(res.group.id);
      setCreatedGroup(res.group);
      showToast(`Meal Circle "${res.group.name}" created!`);
    } catch (err) {
      showToast(err.userMessage || 'Could not create circle.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = () => {
    if (!createdGroup) return;
    navigator.clipboard?.writeText(createdGroup.joinCode);
    setCopied(true);
    showToast(`Copied join code ${createdGroup.joinCode}`);
    setTimeout(() => setCopied(false), 2000);
  };

  if (createdGroup) {
    return (
      <div className="mx-auto max-w-xl">
        <div className="card p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Sparkles className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-ink">Meal Circle Created!</h1>
          <p className="mt-2 text-sm text-muted">
            Share this code with your hostel friends so they can join <strong>{createdGroup.name}</strong> and submit their preferences.
          </p>

          <div className="mt-6 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50/70 p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Unique Join Code</p>
            <p className="mt-2 text-4xl font-extrabold tracking-widest text-brand-600">
              {createdGroup.joinCode}
            </p>
            <button onClick={handleCopy} className="btn-primary mt-4 py-2 text-xs">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy Join Code'}
            </button>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-xl bg-cream p-3">
              <p className="text-muted">Admin</p>
              <p className="font-bold text-ink truncate">{user?.name?.split(' ')[0]}</p>
            </div>
            <div className="rounded-xl bg-cream p-3">
              <p className="text-muted">Budget/Person</p>
              <p className="font-bold text-ink">{formatINR(createdGroup.budgetPerPerson)}</p>
            </div>
            <div className="rounded-xl bg-cream p-3">
              <p className="text-muted">Meal</p>
              <p className="font-bold text-ink">{createdGroup.mealType}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => navigate(`/circles/${createdGroup.id}`)}
              className="btn-primary"
            >
              Open Meal Circle Room
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Create a Smart Meal Circle</h1>
        <p className="text-sm text-muted">
          Set the ground rules once and get a unique invite code for your friends.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Meal Circle Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Hostel 4 Late-Night Biryani Squad"
              className="input"
              required
            />
          </div>

          <div>
            <label className="label">College / Campus</label>
            <input
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              className="input"
              required
            />
          </div>

          <div>
            <label className="label">Delivery Hostel / Drop Point</label>
            <input
              value={form.hostelAddress}
              onChange={(e) => setForm({ ...form, hostelAddress: e.target.value })}
              className="input"
              required
            />
          </div>

          <div>
            <label className="label">Expected Participants</label>
            <div className="relative">
              <Users className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="number"
                min={2}
                max={30}
                value={form.maxParticipants}
                onChange={(e) => setForm({ ...form, maxParticipants: Number(e.target.value) })}
                className="input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="label">Budget Per Person (₹)</label>
            <input
              type="number"
              min={50}
              max={5000}
              step={10}
              value={form.budgetPerPerson}
              onChange={(e) => setForm({ ...form, budgetPerPerson: Number(e.target.value) })}
              className="input"
            />
            <p className="mt-1 text-[11px] font-semibold text-emerald-700">
              Est. total group budget: {formatINR(form.maxParticipants * form.budgetPerPerson)}
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label">Meal Type</label>
            <div className="grid grid-cols-2 gap-2">
              {MEAL_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm({ ...form, mealType: type })}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                    form.mealType === type
                      ? 'border-brand-500 bg-brand-500 text-white shadow-sm'
                      : 'border-[#E7DDD4] bg-white text-ink hover:border-brand-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Food Preference</label>
            <div className="grid grid-cols-3 gap-2">
              {FOOD_PREFS.map((pref) => (
                <button
                  key={pref}
                  type="button"
                  onClick={() => setForm({ ...form, foodPreference: pref })}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                    form.foodPreference === pref
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                      : 'border-[#E7DDD4] bg-white text-ink hover:border-emerald-400'
                  }`}
                >
                  {pref}
                </button>
              ))}
            </div>

            <label className="label mt-4">Order Mode</label>
            <div className="grid grid-cols-2 gap-2">
              {['Delivery', 'Pickup'].map((dt) => (
                <button
                  key={dt}
                  type="button"
                  onClick={() => setForm({ ...form, deliveryType: dt })}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                    form.deliveryType === dt
                      ? 'border-ink bg-ink text-white'
                      : 'border-[#E7DDD4] bg-white text-ink hover:border-ink/40'
                  }`}
                >
                  {dt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="label">Group Dietary Restrictions (Optional)</label>
          <div className="flex flex-wrap gap-2">
            {RESTRICTIONS.map((r) => {
              const active = form.dietaryRestrictions.includes(r);
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => toggleRestriction(r)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'border-red-300 bg-red-50 text-red-700'
                      : 'border-[#E7DDD4] bg-white text-muted hover:border-brand-300 hover:text-ink'
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#F1EAE4] pt-5">
          <button type="button" onClick={() => navigate('/circles')} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={creating} className="btn-primary px-6">
            {creating && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Circle & Get Join Code
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
