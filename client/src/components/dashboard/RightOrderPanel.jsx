import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Users,
  Sparkles,
  MapPin,
  Tag,
  ShoppingBag,
  ArrowRight,
  Calculator,
  Minus,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCircle } from '../../context/CircleContext';
import { useToast } from '../../context/ToastContext';
import { cartService } from '../../services';
import { formatINR } from '../../utils/format';
import { FoodImage } from '../common/FoodImage';
import { VegNonVegIcon } from '../common/VegNonVegIcon';

/**
 * Right contextual panel inspired by the LetsMeal & Group Catering reference images:
 * - Orange Budget / Balance Card with 3 quick actions
 * - Campus / Hostel Delivery Address
 * - Live Active Group Cart / Order Menu with steppers, coupon hint & Checkout CTA
 */
export const RightOrderPanel = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activeCircle, activeCart, activeBreakdown, refreshActiveCart } = useCircle();
  const { showToast } = useToast();

  const items = activeCart?.items || [];
  const totalBudget = activeCircle
    ? activeCircle.budgetPerPerson * Math.max(1, activeCircle.members?.length || 1)
    : user?.defaultBudget || 250;

  const updateQty = async (itemId, nextQty) => {
    if (!activeCircle) return;
    try {
      const res = await cartService.updateItem(activeCircle.id, itemId, { quantity: nextQty });
      await refreshActiveCart(activeCircle.id);
      if (nextQty <= 0) showToast('Item removed from group cart', 'info');
      return res;
    } catch (err) {
      showToast(err.userMessage || 'Could not update item', 'error');
    }
  };

  return (
    <aside className="flex flex-col gap-5">
      {/* Orange Budget / Balance Card (Image 1 inspiration) */}
      <div className="rounded-3xl bg-gradient-to-br from-brand-400 to-brand-600 p-5 text-white shadow-brand">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-white/85">
              {activeCircle ? 'Circle Group Budget' : 'Your Meal Budget'}
            </p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight">{formatINR(totalBudget)}</p>
            {activeCircle && (
              <p className="mt-0.5 text-[11px] font-medium text-white/85">
                {formatINR(activeCircle.budgetPerPerson)}/person · {activeCircle.members?.length || 1} members
              </p>
            )}
          </div>
          <button
            onClick={() => navigate('/circles/create')}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white hover:bg-white/30 transition-colors"
            title="Start new Meal Circle"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            onClick={() => navigate('/circles/create')}
            className="flex flex-col items-center gap-1 rounded-2xl bg-white/15 py-2.5 text-[11px] font-semibold hover:bg-white/25 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Circle</span>
          </button>
          <button
            onClick={() => navigate('/circles/join')}
            className="flex flex-col items-center gap-1 rounded-2xl bg-white/15 py-2.5 text-[11px] font-semibold hover:bg-white/25 transition-colors"
          >
            <Users className="h-4 w-4" />
            <span>Join</span>
          </button>
          <button
            onClick={() => navigate('/cart')}
            className="flex flex-col items-center gap-1 rounded-2xl bg-white/15 py-2.5 text-[11px] font-semibold hover:bg-white/25 transition-colors"
          >
            <Calculator className="h-4 w-4" />
            <span>Split</span>
          </button>
        </div>
      </div>

      {/* Campus Address Card */}
      <div className="card p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wide text-muted">Campus Drop</span>
          <button
            onClick={() => navigate('/profile')}
            className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-600 hover:bg-brand-100"
          >
            Change
          </button>
        </div>
        <div className="mt-2 flex items-start gap-2.5">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500">
            <MapPin className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink truncate">
              {activeCircle?.hostelAddress || user?.hostel || 'Hostel 4, Main Lounge'}
            </p>
            <p className="text-xs text-muted truncate">
              {activeCircle?.college || user?.college || 'IIT Bombay'}
            </p>
          </div>
        </div>
      </div>

      {/* Live Order Menu / Group Cart Panel */}
      <div className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-brand-500" />
            <h3 className="text-sm font-bold text-ink">Group Order Menu</h3>
          </div>
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-600">
            {items.reduce((s, i) => s + i.quantity, 0)} items
          </span>
        </div>

        {activeCircle && (
          <button
            onClick={() => navigate(`/circles/${activeCircle.id}`)}
            className="mb-3 flex w-full items-center justify-between rounded-xl bg-cream px-3 py-2 text-left text-xs hover:bg-brand-50 transition-colors"
          >
            <span className="font-semibold text-ink truncate">{activeCircle.name}</span>
            <span className="shrink-0 font-bold text-brand-600">{activeCircle.joinCode}</span>
          </button>
        )}

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E7DDD4] px-4 py-6 text-center">
            <p className="text-xs font-medium text-muted">Your group cart is empty.</p>
            <button
              onClick={() => navigate('/recommendations')}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Get Smart Picks
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => {
                const lineKey = item.cartItemId || item.itemId;
                return (
                <div key={lineKey} className="flex items-center gap-2.5">
                  <FoodImage
                    src={item.image}
                    alt={item.name}
                    className="h-11 w-11 shrink-0 rounded-xl border border-[#F1EAE4]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <VegNonVegIcon isVeg={item.isVeg} size="sm" />
                      <p className="truncate text-xs font-bold text-ink">{item.name}</p>
                    </div>
                    <p className="text-[11px] font-medium text-muted">
                      {formatINR(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg border border-[#E7DDD4] bg-cream px-1 py-0.5">
                    <button
                      onClick={() => updateQty(lineKey, item.quantity - 1)}
                      className="p-0.5 text-muted hover:text-red-600"
                      title="Decrease"
                    >
                      {item.quantity === 1 ? <Trash2 className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                    </button>
                    <span className="w-4 text-center text-[11px] font-bold">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(lineKey, item.quantity + 1)}
                      className="p-0.5 text-brand-600 hover:text-brand-700"
                      title="Increase"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                );
              })}
            </div>

            {activeBreakdown && (
              <div className="mt-4 space-y-1.5 border-t border-[#F1EAE4] pt-3 text-xs">
                <div className="flex justify-between text-muted">
                  <span>Shared Delivery</span>
                  <span className="font-semibold text-ink">{formatINR(activeBreakdown.deliveryFee)}</span>
                </div>
                {activeBreakdown.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon Discount</span>
                    <span className="font-semibold">−{formatINR(activeBreakdown.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 text-sm font-extrabold text-ink">
                  <span>Total</span>
                  <span className="text-brand-600">{formatINR(activeBreakdown.totalPayable)}</span>
                </div>
                {activeBreakdown.estimatedSavings > 0 && (
                  <p className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700">
                    Saving ~{formatINR(activeBreakdown.estimatedSavings)} together!
                  </p>
                )}
              </div>
            )}

            <button
              onClick={() => navigate('/cart')}
              className="mt-3 flex w-full items-center justify-between rounded-xl border border-dashed border-brand-300 bg-brand-50/70 px-3 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50"
            >
              <span className="flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5" />
                {activeCart?.couponCode ? `Applied: ${activeCart.couponCode}` : 'Got a coupon code?'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button onClick={() => navigate('/cart')} className="btn-primary mt-3 w-full">
              Review & Split Bill
            </button>
          </>
        )}
      </div>
    </aside>
  );
};
