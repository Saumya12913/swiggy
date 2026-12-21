import { Check, Sparkles, Clock, Star, ShoppingBag, Info } from 'lucide-react';
import { formatINR, getInitials } from '../../utils/format';
import { FoodImage } from '../common/FoodImage';
import { VegNonVegIcon } from '../common/VegNonVegIcon';

const STEPS = [
  'Waiting for members',
  'Collecting preferences',
  'Recommendations ready',
  'Finalizing order',
  'Order placed',
];

export const StatusStepper = ({ status }) => {
  const currentIdx = Math.max(0, STEPS.indexOf(status));

  return (
    <div className="flex items-center overflow-x-auto pb-1">
      {STEPS.map((step, idx) => {
        const done = idx < currentIdx;
        const active = idx === currentIdx;
        return (
          <div key={step} className="flex items-center shrink-0">
            <div className="flex items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all ${
                  done
                    ? 'bg-emerald-600 text-white'
                    : active
                      ? 'bg-brand-500 text-white ring-4 ring-brand-100'
                      : 'bg-[#EDE4DC] text-muted'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </div>
              <span
                className={`text-xs font-semibold whitespace-nowrap ${
                  active ? 'text-brand-600' : done ? 'text-emerald-700' : 'text-muted'
                }`}
              >
                {step}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={`mx-3 h-0.5 w-6 sm:w-10 rounded-full ${
                  idx < currentIdx ? 'bg-emerald-500' : 'bg-[#E7DDD4]'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export const ParticipantAvatars = ({ members = [], preferences = [], itemCounts = {} }) => (
  <div className="flex items-center gap-3 overflow-x-auto pb-1">
    {members.map((m) => {
      const submitted = preferences.some((p) => String(p.userId) === String(m.userId));
      const count = itemCounts[String(m.userId)] || 0;
      return (
        <div key={m.userId} className="flex flex-col items-center gap-1 shrink-0 min-w-[60px]">
          <div className="relative">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold text-white ring-2 ring-white shadow-sm"
              style={{ backgroundColor: m.avatarColor || '#FC8019' }}
            >
              {getInitials(m.name)}
            </div>
            {count > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {count}
              </span>
            ) : submitted ? (
              <span
                className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-white ring-2 ring-white"
                title="Preferences submitted"
              >
                <Check className="h-2.5 w-2.5" />
              </span>
            ) : null}
          </div>
          <span className="max-w-[68px] truncate text-[11px] font-semibold text-ink">
            {m.name.split(' ')[0]}
          </span>
        </div>
      );
    })}
  </div>
);

export const RecommendationCard = ({ rec, rank, onLoadToCart, loading }) => (
  <div className="card-hover overflow-hidden p-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <div className="relative shrink-0">
        <FoodImage
          src={rec.image}
          alt={rec.restaurantName}
          className="h-24 w-24 rounded-2xl border border-[#F1EAE4]"
        />
        {rank === 1 && (
          <span className="absolute -left-2 -top-2 inline-flex items-center gap-1 rounded-full bg-brand-500 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
            <Sparkles className="h-3 w-3" /> Best Fit
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">{rec.restaurantName}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {rec.rating}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {rec.deliveryTime}
              </span>
              <span>{(rec.cuisine || []).join(' · ')}</span>
              {rec.vegOnly && (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  Pure Veg
                </span>
              )}
            </div>
          </div>

          <div className="text-right">
            <p className="text-xl font-extrabold text-brand-600">{formatINR(rec.costPerPerson)}</p>
            <p className="text-[11px] font-medium text-muted">per person · est.</p>
          </div>
        </div>

        {/* Transparent Scores Bar */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-emerald-50/80 px-3 py-2">
            <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">Compatibility</p>
            <p className="text-sm font-extrabold text-emerald-800">{rec.compatibilityScore}%</p>
          </div>
          <div className="rounded-xl bg-brand-50/80 px-3 py-2">
            <p className="text-[10px] font-bold uppercase tracking-wide text-brand-700">Budget Fit</p>
            <p className="text-sm font-extrabold text-brand-800">{rec.budgetFitScore}%</p>
          </div>
          <div className="rounded-xl bg-blue-50/80 px-3 py-2">
            <p className="text-[10px] font-bold uppercase tracking-wide text-blue-700">Pref Match</p>
            <p className="text-sm font-extrabold text-blue-800">{rec.preferenceMatch}%</p>
          </div>
        </div>

        {/* Explanation */}
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-cream px-3 py-2.5 text-xs text-[#4A4744]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
          <p>{rec.reason}</p>
        </div>

        {/* Suggested dishes mapped to members */}
        {rec.suggestedDishes?.length > 0 && (
          <div className="mt-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-muted">
              Suggested Group Combo ({formatINR(rec.estimatedTotal)} incl. est. delivery & tax)
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {rec.suggestedDishes.map((d, i) => (
                <div
                  key={`${d.memberId}-${i}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#F1EAE4] bg-white px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <VegNonVegIcon isVeg={d.isVeg} size="sm" />
                      <p className="truncate text-xs font-bold text-ink">{d.name}</p>
                    </div>
                    <p className="text-[11px] text-muted">For {d.memberName}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-extrabold text-ink">{formatINR(d.price)}</p>
                    <p className={`text-[10px] font-semibold ${d.withinMemberBudget ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {d.withinMemberBudget ? 'In budget' : `Over by ${formatINR(d.price - d.memberBudget)}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-muted">{rec.excludedDishesNote}</p>
          {onLoadToCart && (
            <button
              onClick={() => onLoadToCart(rec)}
              disabled={loading || !rec.suggestedDishes?.length}
              className="btn-primary py-2 text-xs"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Load Combo into Group Cart
            </button>
          )}
        </div>
      </div>
    </div>
  </div>
);
