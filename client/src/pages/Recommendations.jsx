import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Loader2, RefreshCw, Info } from 'lucide-react';
import { useCircle } from '../context/CircleContext';
import { useToast } from '../context/ToastContext';
import { recommendationService, cartService, groupService } from '../services';
import { formatINR } from '../utils/format';
import { RecommendationCard } from '../components/group/GroupComponents';
import { DemoBanner, EmptyState } from '../components/common/UI';

export default function Recommendations() {
  const { circles, activeCircle, selectCircle, refreshActiveCart } = useCircle();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busyCombo, setBusyCombo] = useState(false);

  const loadRecommendations = useCallback(async (circleId) => {
    setLoading(true);
    try {
      const res = circleId
        ? await recommendationService.forGroup(circleId)
        : await recommendationService.compute({ budgetPerPerson: 220, foodPreference: 'Both' });
      setData(res);
    } catch (err) {
      showToast(err.userMessage || 'Could not load recommendations', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecommendations(activeCircle?.id);
  }, [activeCircle?.id, loadRecommendations]);

  const handleLoadToCart = async (rec) => {
    if (!activeCircle) {
      showToast('Create or join a Meal Circle first!', 'info');
      navigate('/circles/create');
      return;
    }
    setBusyCombo(true);
    try {
      await cartService.bulkReplace(activeCircle.id, {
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
      await groupService.updateStatus(activeCircle.id, {
        status: 'Finalizing order',
        selectedRestaurantId: rec.restaurantId,
      });
      await refreshActiveCart(activeCircle.id);
      showToast(`Combo from ${rec.restaurantName} loaded into Group Cart!`);
      navigate('/cart');
    } catch (err) {
      showToast(err.userMessage || 'Could not load combo', 'error');
    } finally {
      setBusyCombo(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 border border-brand-200 px-3 py-1 text-xs font-bold text-brand-700 mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            Rule-Based Smart Matcher (Transparent Scoring)
          </div>
          <h1 className="text-2xl font-extrabold text-ink">Smart Group Recommendations</h1>
          <p className="text-sm text-muted">
            Automatically ranks restaurants & combos by dietary safety, budget fit, and cuisine overlap.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {circles.length > 0 && (
            <select
              value={activeCircle?.id || ''}
              onChange={(e) => selectCircle(e.target.value)}
              className="input py-2 w-auto font-semibold"
            >
              {circles.map((c) => (
                <option key={c.id} value={c.id}>
                  Circle: {c.name}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={() => loadRecommendations(activeCircle?.id)}
            disabled={loading}
            className="btn-secondary py-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <DemoBanner compact />
        </div>
      </div>

      {/* Group Summary Strip */}
      {data?.groupSummary && (
        <div className="card p-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-cream p-3">
            <p className="text-[11px] font-bold uppercase text-muted">Participants</p>
            <p className="text-lg font-extrabold text-ink">{data.groupSummary.memberCount}</p>
          </div>
          <div className="rounded-xl bg-cream p-3">
            <p className="text-[11px] font-bold uppercase text-muted">Group Budget</p>
            <p className="text-lg font-extrabold text-emerald-700">{formatINR(data.groupSummary.totalGroupBudget)}</p>
          </div>
          <div className="rounded-xl bg-cream p-3">
            <p className="text-[11px] font-bold uppercase text-muted">Avg Cap / Person</p>
            <p className="text-lg font-extrabold text-ink">{formatINR(data.groupSummary.avgBudget)}</p>
          </div>
          <div className="rounded-xl bg-cream p-3">
            <p className="text-[11px] font-bold uppercase text-muted">Diet Mix</p>
            <p className="text-sm font-extrabold text-brand-600 mt-1">
              {data.groupSummary.hasVegRequirement && data.groupSummary.hasNonVegMember
                ? 'Veg + Non-Veg'
                : data.groupSummary.hasVegRequirement
                  ? 'Strict Veg Included'
                  : 'Open / Both'}
            </p>
          </div>
        </div>
      )}

      {/* Transparency Note */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <p>
          <strong>Scoring Formula:</strong> 35% Dietary Coverage + 35% Group & Individual Budget Fit + 20% Cuisine Preference Match + 10% Rating. This uses a deterministic rule-based engine with local demo restaurant data (no fabricated AI claims).
        </p>
      </div>

      {data && data.hasSuitableOption === false && data.noMatchReason && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>{data.noMatchReason}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-muted gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-brand-500" />
          Analyzing group preferences & budgets...
        </div>
      ) : !data?.recommendations?.length ? (
        <EmptyState
          icon={Sparkles}
          title="No recommendations available yet"
          description="Submit preferences inside a Meal Circle to generate personalized group combos."
        />
      ) : (
        <div className="space-y-4">
          {data.recommendations.map((rec, idx) => (
            <RecommendationCard
              key={rec.restaurantId}
              rec={rec}
              rank={idx + 1}
              loading={busyCombo}
              onLoadToCart={activeCircle ? handleLoadToCart : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
