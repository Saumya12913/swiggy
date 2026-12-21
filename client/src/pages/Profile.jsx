import { useState } from 'react';
import { Save, Loader2, GraduationCap, MapPin, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services';
import { getInitials } from '../utils/format';

const CUISINES = ['Biryani', 'North Indian', 'South Indian', 'Pizza', 'Burgers', 'Chinese'];
const RESTRICTIONS = ['Peanut Allergy', 'No Mushroom', 'Lactose Intolerant', 'Gluten Free', 'No Onion-Garlic Preferred'];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    college: user?.college || '',
    hostel: user?.hostel || '',
    phone: user?.phone || '',
    defaultBudget: user?.defaultBudget || 250,
    foodType: user?.foodPreferences?.foodType || 'Both',
    cuisines: user?.foodPreferences?.cuisines || ['North Indian'],
    spiceLevel: user?.foodPreferences?.spiceLevel || 'Medium',
    dietaryRestrictions: user?.dietaryRestrictions || [],
  });
  const [saving, setSaving] = useState(false);

  const toggleArr = (key, val) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter((x) => x !== val) : [...prev[key], val],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authService.updateProfile({
        name: form.name,
        college: form.college,
        hostel: form.hostel,
        phone: form.phone,
        defaultBudget: Number(form.defaultBudget),
        foodPreferences: {
          foodType: form.foodType,
          cuisines: form.cuisines,
          spiceLevel: form.spiceLevel,
        },
        dietaryRestrictions: form.dietaryRestrictions,
      });
      updateUser(res.user);
      showToast('Profile saved successfully!');
    } catch (err) {
      showToast(err.userMessage || 'Could not save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="card p-6 flex flex-wrap items-center gap-5">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-3xl text-2xl font-extrabold text-white shadow-md"
          style={{ backgroundColor: user?.avatarColor || '#FC8019' }}
        >
          {getInitials(user?.name)}
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-ink">{user?.name}</h1>
          <p className="text-sm text-muted">{user?.email}</p>
          <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold text-[#5C5955]">
            <span className="inline-flex items-center gap-1"><GraduationCap className="h-3.5 w-3.5 text-brand-500" /> {user?.college}</span>
            <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-brand-500" /> {user?.hostel}</span>
            <span className="inline-flex items-center gap-1"><Wallet className="h-3.5 w-3.5 text-emerald-600" /> ₹{user?.defaultBudget}/meal</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="card p-6 space-y-5">
        <h2 className="text-lg font-extrabold text-ink">Student Details & Default Food Preferences</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Full Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">College Name</label>
            <input value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Hostel / Drop Location</label>
            <input value={form.hostel} onChange={(e) => setForm({ ...form, hostel: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Default Budget Per Meal (₹)</label>
            <input
              type="number"
              min={50}
              max={5000}
              value={form.defaultBudget}
              onChange={(e) => setForm({ ...form, defaultBudget: Number(e.target.value) })}
              className="input"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Default Diet</label>
            <div className="grid grid-cols-3 gap-2">
              {['Veg', 'Non-Veg', 'Both'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setForm({ ...form, foodType: t })}
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    form.foodType === t
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-[#E7DDD4] bg-white text-ink'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Spice Preference</label>
            <div className="grid grid-cols-3 gap-2">
              {['Mild', 'Medium', 'Spicy'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm({ ...form, spiceLevel: s })}
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    form.spiceLevel === s
                      ? 'border-brand-500 bg-brand-500 text-white'
                      : 'border-[#E7DDD4] bg-white text-ink'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="label">Favourite Cuisines</label>
          <div className="flex flex-wrap gap-2">
            {CUISINES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => toggleArr('cuisines', c)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  form.cuisines.includes(c)
                    ? 'border-brand-500 bg-brand-500 text-white'
                    : 'border-[#E7DDD4] bg-white text-ink'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Dietary Restrictions / Allergies</label>
          <div className="flex flex-wrap gap-2">
            {RESTRICTIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => toggleArr('dietaryRestrictions', r)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  form.dietaryRestrictions.includes(r)
                    ? 'border-red-300 bg-red-50 text-red-700'
                    : 'border-[#E7DDD4] bg-white text-muted'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className="btn-primary px-6">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}
