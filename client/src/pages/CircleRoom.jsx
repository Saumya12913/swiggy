import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Copy,
  Check,
  Sparkles,
  ShoppingBag,
  Users,
  Wallet,
  Save,
  Loader2,
  LogOut,
  ArrowRight,
  UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCircle } from '../context/CircleContext';
import { useToast } from '../context/ToastContext';
import { groupService, recommendationService, cartService } from '../services';
import { formatINR, getInitials, STATUS_COLORS } from '../utils/format';
import { StatusStepper, ParticipantAvatars, RecommendationCard } from '../components/group/GroupComponents';
import { VegNonVegIcon } from '../components/common/VegNonVegIcon';

const CUISINES = ['Biryani', 'North Indian', 'South Indian', 'Pizza', 'Burgers', 'Chinese'];
const CATEGORIES = ['Main Course', 'Snacks', 'Breakfast', 'Combos'];
const RESTRICTIONS = ['Peanut Allergy', 'No Mushroom', 'Lactose Intolerant', 'Gluten Free', 'No Onion-Garlic Preferred'];

export default function CircleRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { selectCircle, refreshCircles, refreshActiveCart } = useCircle();
  const { showToast } = useToast();

  const [group, setGroup] = useState(null);
  const [preferences, setPreferences] = useState([]);
  const [cart, setCart] = useState(null);
  const [recs, setRecs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingPref, setSavingPref] = useState(false);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [loadingCartCombo, setLoadingCartCombo] = useState(false);
  const [copied, setCopied] = useState(false);

  const [prefForm, setPrefForm] = useState({
    foodCategory: 'Main Course',
    foodType: user?.foodPreferences?.foodType || 'Veg',
    cuisine: user?.foodPreferences?.cuisines || ['North Indian'],
    maximumBudget: user?.defaultBudget || 220,
    restrictions: user?.dietaryRestrictions || [],
    specialRequests: '',
  });

  const loadRoom = useCallback(async () => {
    try {
      const [gRes, cRes] = await Promise.all([groupService.get(id), cartService.get(id)]);
      setGroup(gRes.group);
      setPreferences(gRes.preferences || []);
      setCart(cRes.cart);
      selectCircle(gRes.group.id);

      const mine = (gRes.preferences || []).find((p) => String(p.userId) === String(user?.id));
      if (mine) {
        setPrefForm({
          foodCategory: mine.foodCategory || 'Main Course',
          foodType: mine.foodType || 'Veg',
          cuisine: mine.cuisine || ['North Indian'],
          maximumBudget: mine.maximumBudget || gRes.group.budgetPerPerson,
          restrictions: mine.restrictions || [],
          specialRequests: mine.specialRequests || '',
        });
      } else {
        setPrefForm((prev) => ({ ...prev, maximumBudget: gRes.group.budgetPerPerson }));
      }
    } catch (err) {
      showToast(err.userMessage || 'Could not load Meal Circle', 'error');
      navigate('/circles');
    } finally {
      setLoading(false);
    }
  }, [id, user?.id, selectCircle, showToast, navigate]);

  useEffect(() => {
    loadRoom();
  }, [loadRoom]);

  const handleCopy = () => {
    if (!group) return;
    navigator.clipboard?.writeText(group.joinCode);
    setCopied(true);
    showToast(`Copied join code ${group.joinCode}`);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleCuisine = (c) => {
    setPrefForm((prev) => ({
      ...prev,
      cuisine: prev.cuisine.includes(c) ? prev.cuisine.filter((x) => x !== c) : [...prev.cuisine, c],
    }));
  };

  const toggleRestriction = (r) => {
    setPrefForm((prev) => ({
      ...prev,
      restrictions: prev.restrictions.includes(r)
        ? prev.restrictions.filter((x) => x !== r)
        : [...prev.restrictions, r],
    }));
  };

  const handleSavePreference = async (e) => {
    e.preventDefault();
    setSavingPref(true);
    try {
      await groupService.submitPreference(id, prefForm);
      showToast('Your food preferences are saved!');
      await loadRoom();
      await refreshCircles();
    } catch (err) {
      showToast(err.userMessage || 'Could not save preferences', 'error');
    } finally {
      setSavingPref(false);
    }
  };

  const handleGenerateRecommendations = async () => {
    setLoadingRecs(true);
    try {
      const res = await recommendationService.forGroup(id);
      setRecs(res);
      showToast('Smart recommendations generated!');
    } catch (err) {
      showToast(err.userMessage || 'Failed to compute recommendations', 'error');
    } finally {
      setLoadingRecs(false);
    }
  };

  const handleLoadComboToCart = async (rec) => {
    setLoadingCartCombo(true);
    try {
      await cartService.bulkReplace(id, {
        restaurantId: rec.restaurantId,
        restaurantName: rec.restaurantName,
        deliveryFee: rec.deliveryFee,
        items: rec.suggestedDishes.map((d) => ({
          itemId: d.itemId,
          restaurantId: rec.restaurantId,
          restaurantName: rec.restaurantName,
          name: d.name,
          price: d.price,
          quantity: 1,
          isVeg: d.isVeg,
          image: d.image,
          assignedTo: [d.memberId],
          assignedNames: [d.memberName],
        })),
      });
      await groupService.updateStatus(id, {
        status: 'Finalizing order',
        selectedRestaurantId: rec.restaurantId,
      });
      await refreshActiveCart(id);
      await loadRoom();
      showToast(`Loaded ${rec.restaurantName} combo into Group Cart!`);
      navigate('/cart');
    } catch (err) {
      showToast(err.userMessage || 'Could not load combo', 'error');
    } finally {
      setLoadingCartCombo(false);
    }
  };

  const handleLeave = async () => {
    try {
      await groupService.leave(id);
      await refreshCircles();
      showToast('You left the Meal Circle.', 'info');
      navigate('/circles');
    } catch (err) {
      showToast(err.userMessage || 'Could not leave circle', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-brand-500" />
        Loading Meal Circle room...
      </div>
    );
  }

  if (!group) return null;

  const totalGroupBudget = (group.members || []).reduce((sum, m) => {
    const p = preferences.find((pr) => String(pr.userId) === String(m.userId));
    return sum + (p?.maximumBudget || group.budgetPerPerson || 0);
  }, 0);

  const itemCounts = {};
  (cart?.items || []).forEach((item) => {
    (item.assignedTo || []).forEach((uid) => {
      itemCounts[String(uid)] = (itemCounts[String(uid)] || 0) + item.quantity;
    });
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_COLORS[group.status] || ''}`}>
                {group.status}
              </span>
              <span className="text-xs font-semibold text-muted">
                {group.mealType} · {group.deliveryType} · {group.college}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">{group.name}</h1>
            <p className="mt-1 text-xs text-muted">Drop point: {group.hostelAddress}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-brand-300 bg-brand-50 px-4 py-2 text-sm font-extrabold text-brand-700 hover:bg-brand-100"
            >
              <span>{group.joinCode}</span>
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            </button>
            <button onClick={() => navigate('/cart')} className="btn-primary">
              <ShoppingBag className="h-4 w-4" />
              Group Cart ({(cart?.items || []).reduce((s, i) => s + i.quantity, 0)})
            </button>
          </div>
        </div>

        {/* Status Stepper */}
        <div className="mt-6 border-t border-[#F1EAE4] pt-4">
          <StatusStepper status={group.status} />
        </div>

        {/* Quick stats */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-cream p-3.5">
            <p className="text-[11px] font-bold uppercase text-muted flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-brand-500" /> Members
            </p>
            <p className="mt-1 text-lg font-extrabold text-ink">
              {group.members?.length || 0} / {group.maxParticipants}
            </p>
          </div>
          <div className="rounded-2xl bg-cream p-3.5">
            <p className="text-[11px] font-bold uppercase text-muted flex items-center gap-1">
              <Wallet className="h-3.5 w-3.5 text-emerald-600" /> Group Budget
            </p>
            <p className="mt-1 text-lg font-extrabold text-emerald-700">{formatINR(totalGroupBudget)}</p>
          </div>
          <div className="rounded-2xl bg-cream p-3.5">
            <p className="text-[11px] font-bold uppercase text-muted">Prefs Submitted</p>
            <p className="mt-1 text-lg font-extrabold text-ink">
              {preferences.length} / {group.members?.length || 0}
            </p>
          </div>
          <div className="rounded-2xl bg-cream p-3.5">
            <p className="text-[11px] font-bold uppercase text-muted">Cart Total</p>
            <p className="mt-1 text-lg font-extrabold text-brand-600">{formatINR(cart?.total || 0)}</p>
          </div>
        </div>
      </div>

      {/* Horizontal Avatar Strip (Image 2 inspiration) */}
      <div className="card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-ink">Participants & Submissions</h2>
          <Link to="/explore" className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline">
            <UtensilsCrossed className="h-3.5 w-3.5" /> Browse Menus
          </Link>
        </div>
        <ParticipantAvatars members={group.members} preferences={preferences} itemCounts={itemCounts} />

        {/* Detailed Member Cards */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(group.members || []).map((m) => {
            const pref = preferences.find((p) => String(p.userId) === String(m.userId));
            return (
              <div key={m.userId} className="rounded-2xl border border-[#F1EAE4] bg-cream/60 p-3.5">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: m.avatarColor || '#FC8019' }}
                  >
                    {getInitials(m.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink">{m.name}</p>
                    <p className="text-[10px] font-semibold uppercase text-brand-600">{m.role}</p>
                  </div>
                </div>
                {pref ? (
                  <div className="mt-2.5 space-y-1 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 font-semibold text-ink">
                        <VegNonVegIcon isVeg={pref.foodType === 'Veg'} size="sm" />
                        {pref.foodType}
                      </span>
                      <span className="font-bold text-emerald-700">{formatINR(pref.maximumBudget)}</span>
                    </div>
                    <p className="truncate text-muted">{(pref.cuisine || []).join(', ')}</p>
                    {pref.restrictions?.length > 0 && (
                      <p className="text-[10px] font-semibold text-red-600 truncate">
                        {pref.restrictions.join(' · ')}
                      </p>
                    )}
                    {pref.specialRequests && (
                      <p className="italic text-[10px] text-muted truncate">&ldquo;{pref.specialRequests}&rdquo;</p>
                    )}
                  </div>
                ) : (
                  <p className="mt-2.5 text-[11px] font-medium text-amber-600">
                    Waiting for preferences...
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Split: Preference Submission Form + Smart Recommendation Launcher */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSavePreference} className="card p-6 lg:col-span-5 space-y-4">
          <h2 className="text-base font-extrabold text-ink">Submit Your Preferences</h2>
          <p className="text-xs text-muted">
            Your choices are factored into the group compatibility score and dish suggestions.
          </p>

          <div>
            <label className="label">Diet Type</label>
            <div className="grid grid-cols-3 gap-2">
              {['Veg', 'Non-Veg', 'Both'].map((ft) => (
                <button
                  key={ft}
                  type="button"
                  onClick={() => setPrefForm({ ...prefForm, foodType: ft })}
                  className={`rounded-xl border py-2 text-xs font-bold transition-all ${
                    prefForm.foodType === ft
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-[#E7DDD4] bg-white text-ink hover:border-emerald-400'
                  }`}
                >
                  {ft}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Category</label>
              <select
                value={prefForm.foodCategory}
                onChange={(e) => setPrefForm({ ...prefForm, foodCategory: e.target.value })}
                className="input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Max Budget (₹)</label>
              <input
                type="number"
                min={50}
                max={5000}
                value={prefForm.maximumBudget}
                onChange={(e) => setPrefForm({ ...prefForm, maximumBudget: Number(e.target.value) })}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="label">Preferred Cuisines</label>
            <div className="flex flex-wrap gap-1.5">
              {CUISINES.map((c) => {
                const active = prefForm.cuisine.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCuisine(c)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                      active
                        ? 'border-brand-500 bg-brand-500 text-white'
                        : 'border-[#E7DDD4] bg-white text-ink hover:border-brand-300'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="label">Allergies / Restrictions</label>
            <div className="flex flex-wrap gap-1.5">
              {RESTRICTIONS.map((r) => {
                const active = prefForm.restrictions.includes(r);
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => toggleRestriction(r)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                      active
                        ? 'border-red-300 bg-red-50 text-red-700'
                        : 'border-[#E7DDD4] bg-white text-muted hover:text-ink'
                    }`}
                  >
                    {r}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="label">Special Requests</label>
            <input
              value={prefForm.specialRequests}
              onChange={(e) => setPrefForm({ ...prefForm, specialRequests: e.target.value })}
              placeholder="e.g. Less spicy, extra chutney"
              className="input"
            />
          </div>

          <button type="submit" disabled={savingPref} className="btn-primary w-full">
            {savingPref ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save My Preferences
          </button>

          <button
            type="button"
            onClick={handleLeave}
            className="flex w-full items-center justify-center gap-1.5 pt-1 text-xs font-semibold text-muted hover:text-red-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            Leave this Meal Circle
          </button>
        </form>

        {/* Smart Recommendation Panel */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-3xl bg-gradient-to-br from-brand-500 to-orange-400 p-6 text-white shadow-brand">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                  <Sparkles className="h-3 w-3" /> Transparent Rule-Based Matcher
                </span>
                <h2 className="mt-2 text-xl font-extrabold">
                  Find the best food plan for everyone
                </h2>
                <p className="mt-1 text-xs text-white/90">
                  Scores restaurants by budget fit, Veg/Non-Veg safety, allergies, and cuisine overlap.
                </p>
              </div>
              <button
                onClick={handleGenerateRecommendations}
                disabled={loadingRecs}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-brand-600 shadow-sm hover:bg-brand-50 transition-colors"
              >
                {loadingRecs ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {recs ? 'Re-run Matcher' : 'Generate Recommendations'}
              </button>
            </div>
          </div>

          {!recs ? (
            <div className="card p-8 text-center">
              <Sparkles className="mx-auto h-9 w-9 text-brand-300" />
              <p className="mt-3 text-sm font-bold text-ink">Ready to match {group.members?.length || 1} members</p>
              <p className="mt-1 text-xs text-muted">
                Click &ldquo;Generate Recommendations&rdquo; above to see ranked restaurants with per-member dish suggestions and budget fit scores.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {recs.hasSuitableOption === false && recs.noMatchReason && (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
                  {recs.noMatchReason}
                </div>
              )}
              {recs.recommendations.slice(0, 3).map((rec, i) => (
                <RecommendationCard
                  key={rec.restaurantId}
                  rec={rec}
                  rank={i + 1}
                  loading={loadingCartCombo}
                  onLoadToCart={handleLoadComboToCart}
                />
              ))}
              <Link
                to="/recommendations"
                className="btn-secondary w-full"
              >
                View All {recs.recommendations.length} Ranked Options
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
