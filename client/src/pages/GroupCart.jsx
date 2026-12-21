import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Tag,
  CheckCircle2,
  Users,
  Wallet,
  AlertCircle,
  Loader2,
  UtensilsCrossed,
  ShieldAlert,
} from 'lucide-react';
import { useCircle } from '../context/CircleContext';
import { useToast } from '../context/ToastContext';
import { cartService, orderService } from '../services';
import { formatINR, getInitials } from '../utils/format';
import { FoodImage } from '../components/common/FoodImage';
import { VegNonVegIcon } from '../components/common/VegNonVegIcon';
import { DemoBanner, EmptyState, Modal } from '../components/common/UI';

const SPLIT_MODES = [
  { id: 'item-based', label: 'Pay for Yourselves', desc: 'Based on assigned dishes' },
  { id: 'equal', label: 'Split Equally', desc: 'Divide total evenly' },
  { id: 'custom', label: 'Custom Split', desc: 'Set each contribution' },
];

export default function GroupCart() {
  const { circles, activeCircle, activeCart, activeBreakdown, selectCircle, refreshActiveCart, refreshCircles } =
    useCircle();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [splitEnabled, setSplitEnabled] = useState(true);
  const [customShares, setCustomShares] = useState({});
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (activeCart?.couponCode) setCouponInput(activeCart.couponCode);
  }, [activeCart?.couponCode]);

  useEffect(() => {
    if (activeBreakdown?.memberBreakdown) {
      const next = {};
      activeBreakdown.memberBreakdown.forEach((m) => {
        next[m.userId] = m.totalShare;
      });
      setCustomShares(next);
    }
  }, [activeBreakdown?.memberBreakdown, activeCart?.splitMode]);

  if (!activeCircle) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="No active Meal Circle selected"
        description="Create or join a Meal Circle to build a consolidated group cart and split delivery fees."
        action={
          <div className="flex gap-3">
            <Link to="/circles/create" className="btn-primary">Create Circle</Link>
            <Link to="/circles/join" className="btn-secondary">Join with Code</Link>
          </div>
        }
      />
    );
  }

  const items = activeCart?.items || [];
  const members = activeCircle.members || [];
  const splitMode = activeCart?.splitMode || 'item-based';

  const handleQty = async (itemId, nextQty) => {
    setBusy(true);
    try {
      await cartService.updateItem(activeCircle.id, itemId, { quantity: nextQty });
      await refreshActiveCart(activeCircle.id);
    } catch (err) {
      showToast(err.userMessage || 'Could not update item', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (itemId) => {
    setBusy(true);
    try {
      await cartService.removeItem(activeCircle.id, itemId);
      await refreshActiveCart(activeCircle.id);
      showToast('Item removed from cart', 'info');
    } catch (err) {
      showToast(err.userMessage || 'Could not remove item', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleAssignToggle = async (item, member) => {
    const lineKey = item.cartItemId || item.itemId;
    const current = (item.assignedTo || []).map(String);
    const uid = String(member.userId);
    const nextIds = current.includes(uid) ? current.filter((x) => x !== uid) : [...current, uid];
    const nextNames = members.filter((m) => nextIds.includes(String(m.userId))).map((m) => m.name);
    setBusy(true);
    try {
      await cartService.updateItem(activeCircle.id, lineKey, {
        assignedTo: nextIds,
        assignedNames: nextNames,
      });
      await refreshActiveCart(activeCircle.id);
    } catch (err) {
      showToast(err.userMessage || 'Could not update assignment', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSplitMode = async (mode) => {
    setBusy(true);
    try {
      await cartService.updateSettings(activeCircle.id, {
        splitMode: mode,
        ...(mode === 'custom' && { customShares }),
      });
      await refreshActiveCart(activeCircle.id);
    } catch (err) {
      showToast(err.userMessage || 'Failed to update split mode', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleApplyCustom = async () => {
    setBusy(true);
    try {
      await cartService.updateSettings(activeCircle.id, { splitMode: 'custom', customShares });
      await refreshActiveCart(activeCircle.id);
      showToast('Custom contributions updated!');
    } catch (err) {
      showToast(err.userMessage || 'Failed to update custom split', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleApplyCoupon = async (codeOverride) => {
    const code = (codeOverride !== undefined ? codeOverride : couponInput).trim().toUpperCase();
    setBusy(true);
    try {
      const res = await cartService.updateSettings(activeCircle.id, { couponCode: code });
      await refreshActiveCart(activeCircle.id);
      if (!code) {
        setCouponInput('');
        showToast('Coupon removed', 'info');
      } else if (res.breakdown?.discount > 0) {
        setCouponInput(code);
        showToast(`Coupon ${code} saved ${formatINR(res.breakdown.discount)}!`);
      } else {
        showToast(res.breakdown?.couponMessage || 'Coupon not applicable for this cart total', 'info');
      }
    } catch (err) {
      showToast(err.userMessage || 'Could not apply coupon', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmOrder = async () => {
    setPlacing(true);
    try {
      const res = await orderService.create({
        groupId: activeCircle.id,
        deliveryAddress: activeCircle.hostelAddress,
      });
      setConfirmOpen(false);
      await refreshActiveCart(activeCircle.id);
      await refreshCircles();
      showToast(res.message || 'Demo order confirmed!');
      navigate('/orders');
    } catch (err) {
      showToast(err.userMessage || 'Order confirmation failed', 'error');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Group Cart & Smart Splitter</h1>
          <p className="text-sm text-muted">
            Assign dishes to friends, apply coupons, and calculate exact individual shares.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {circles.length > 1 && (
            <select
              value={activeCircle.id}
              onChange={(e) => selectCircle(e.target.value)}
              className="input py-2 w-auto font-semibold"
            >
              {circles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.joinCode})
                </option>
              ))}
            </select>
          )}
          <DemoBanner compact />
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your Group Cart is empty"
          description="Browse restaurants or load a smart recommendation combo directly into this Meal Circle."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/recommendations" className="btn-primary">Load Smart Picks</Link>
              <Link to="/explore" className="btn-secondary">
                <UtensilsCrossed className="h-4 w-4" /> Explore Restaurants
              </Link>
            </div>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Cart Items & Member Ownership */}
          <div className="lg:col-span-7 space-y-4">
            <div className="card p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-extrabold text-ink">
                    {activeCart?.restaurantName || 'Consolidated Group Cart'}
                  </h2>
                  <p className="text-xs text-muted">
                    Delivering to {activeCircle.hostelAddress} · {activeCircle.college}
                  </p>
                </div>
                <Link to="/explore" className="text-xs font-bold text-brand-600 hover:underline">
                  + Add More
                </Link>
              </div>

              <div className="divide-y divide-[#F1EAE4]">
                {items.map((item) => {
                  const lineKey = item.cartItemId || item.itemId;
                  const assigned = (item.assignedTo || []).map(String);
                  return (
                    <div key={lineKey} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-start gap-3">
                        <FoodImage
                          src={item.image}
                          alt={item.name}
                          className="h-16 w-16 shrink-0 rounded-2xl border border-[#F1EAE4]"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <VegNonVegIcon isVeg={item.isVeg} />
                                <p className="truncate text-sm font-extrabold text-ink">{item.name}</p>
                              </div>
                              <p className="text-xs text-muted mt-0.5">
                                {formatINR(item.price)} each
                              </p>
                            </div>
                            <p className="text-sm font-extrabold text-ink shrink-0">
                              {formatINR(item.price * item.quantity)}
                            </p>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                            {/* Member Ownership Pills */}
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-bold uppercase text-muted mr-1">For:</span>
                              {members.map((m) => {
                                const isAssigned = assigned.includes(String(m.userId));
                                return (
                                  <button
                                    key={m.userId}
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleAssignToggle(item, m)}
                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-all ${
                                      isAssigned
                                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                                        : 'border-[#E7DDD4] bg-white text-muted hover:text-ink'
                                    }`}
                                    title="Click to assign/unassign member"
                                  >
                                    {m.name.split(' ')[0]}
                                  </button>
                                );
                              })}
                              {assigned.length === 0 && (
                                <span className="text-[10px] font-semibold text-emerald-700">
                                  (Shared equally)
                                </span>
                              )}
                            </div>

                            {/* Quantity Stepper */}
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-2 rounded-xl border border-[#E7DDD4] bg-cream px-2 py-1">
                                <button
                                  onClick={() => handleQty(lineKey, item.quantity - 1)}
                                  disabled={busy}
                                  className="text-muted hover:text-red-600"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="w-4 text-center text-xs font-extrabold">{item.quantity}</span>
                                <button
                                  onClick={() => handleQty(lineKey, item.quantity + 1)}
                                  disabled={busy}
                                  className="text-brand-600 hover:text-brand-700"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <button
                                onClick={() => handleRemove(lineKey)}
                                disabled={busy}
                                className="p-1.5 text-muted hover:text-red-600 transition-colors"
                                title="Remove item"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Coupon Box (Image 6 inspiration) */}
            <div className="card p-5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-ink mb-3">
                <Tag className="h-4 w-4 text-brand-500" />
                Apply Coupon (Demo)
              </div>
              <div className="flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter CIRCLE50, CAMPUS15, or HOSTELFREE"
                  className="input uppercase font-bold"
                />
                <button onClick={() => handleApplyCoupon()} disabled={busy} className="btn-primary shrink-0">
                  Apply
                </button>
              </div>
              {activeBreakdown?.availableCoupons && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {activeBreakdown.availableCoupons.map((cp) => (
                    <button
                      key={cp.code}
                      type="button"
                      onClick={() => handleApplyCoupon(cp.code)}
                      className={`rounded-xl border px-3 py-1.5 text-left text-[11px] transition-all ${
                        activeCart?.couponCode === cp.code
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                          : 'border-dashed border-brand-300 bg-brand-50/60 text-brand-800 hover:bg-brand-50'
                      }`}
                    >
                      <span className="font-extrabold">{cp.code}</span> — {cp.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Smart Budget Splitter & Checkout (Images 2 & 6 inspiration!) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="card p-5">
              {/* Activate Payment Split Toggle (Image 2 inspiration) */}
              <div className="flex items-center justify-between pb-4 border-b border-[#F1EAE4]">
                <div>
                  <h2 className="text-base font-extrabold text-ink">Activate Payment Split</h2>
                  <p className="text-xs text-muted">
                    Split fairly among {members.length} participant{members.length === 1 ? '' : 's'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const next = !splitEnabled;
                    setSplitEnabled(next);
                    if (!next && splitMode === 'custom') {
                      await handleSplitMode('equal');
                    }
                  }}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    splitEnabled ? 'bg-emerald-500' : 'bg-[#D8CFC7]'
                  }`}
                  aria-label="Toggle payment split"
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      splitEnabled ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {splitEnabled && activeBreakdown && (
                <>
                  {/* Split Mode Selector (Image 6 inspiration) */}
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {SPLIT_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        disabled={busy}
                        onClick={() => handleSplitMode(m.id)}
                        className={`rounded-xl border p-2 text-center transition-all ${
                          splitMode === m.id
                            ? 'border-brand-500 bg-brand-50 text-brand-700'
                            : 'border-[#E7DDD4] bg-white text-ink hover:border-brand-300'
                        }`}
                      >
                        <p className="text-[11px] font-extrabold leading-tight">{m.label}</p>
                        <p className="mt-0.5 text-[9px] text-muted leading-tight">{m.desc}</p>
                      </button>
                    ))}
                  </div>

                  {/* Individual Member Breakdown */}
                  <div className="mt-4 space-y-2.5">
                    {activeBreakdown.memberBreakdown.map((m) => (
                      <div
                        key={m.userId}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-cream/80 px-3.5 py-2.5 border border-[#F1EAE4]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                            style={{ backgroundColor: m.avatarColor || '#FC8019' }}
                          >
                            {getInitials(m.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-ink">{m.name}</p>
                            <p className="text-[10px] text-muted">
                              Items {formatINR(m.itemSubtotal)} · Fees {formatINR(m.sharedCharges)}
                            </p>
                          </div>
                        </div>

                        {splitMode === 'custom' ? (
                          <input
                            type="number"
                            min={0}
                            value={customShares[m.userId] ?? m.totalShare}
                            onChange={(e) =>
                              setCustomShares((prev) => ({
                                ...prev,
                                [m.userId]: Math.max(0, Number(e.target.value) || 0),
                              }))
                            }
                            className="w-20 rounded-lg border border-[#E7DDD4] bg-white px-2 py-1 text-right text-xs font-extrabold outline-none focus:border-brand-500"
                          />
                        ) : (
                          <div className="text-right shrink-0">
                            <p className="text-sm font-extrabold text-ink">{formatINR(m.totalShare)}</p>
                            {m.budget > 0 && (
                              <p
                                className={`text-[10px] font-bold ${
                                  m.withinBudget ? 'text-emerald-600' : 'text-red-600'
                                }`}
                              >
                                {m.withinBudget ? 'In budget' : `Over ${formatINR(m.totalShare - m.budget)}`}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}

                    {splitMode === 'custom' && (() => {
                      const liveSum = (activeBreakdown.memberBreakdown || []).reduce(
                        (s, m) => s + Math.max(0, Math.round(Number(customShares[m.userId] ?? m.totalShare) || 0)),
                        0
                      );
                      const liveDiff = activeBreakdown.totalPayable - liveSum;
                      return (
                        <div className="flex items-center justify-between pt-1">
                          <span
                            className={`text-xs font-bold ${
                              liveDiff === 0 ? 'text-emerald-600' : 'text-red-600'
                            }`}
                          >
                            {liveDiff === 0
                              ? 'Split matches total!'
                              : `Diff: ${formatINR(liveDiff)}`}
                          </span>
                          <button onClick={handleApplyCustom} disabled={busy} className="btn-secondary py-1.5 px-3 text-xs">
                            Update Split
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                </>
              )}

              {/* Bill Details (Image 6 inspiration) */}
              {activeBreakdown && (
                <div className="mt-5 space-y-2 border-t border-[#F1EAE4] pt-4 text-xs">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink mb-2">
                    Bill Details
                  </h3>
                  <div className="flex justify-between text-[#5C5955]">
                    <span>Item Total</span>
                    <span className="font-semibold text-ink">{formatINR(activeBreakdown.itemTotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#5C5955]">
                    <span>Shared Delivery Fee</span>
                    <span className="font-semibold text-ink">{formatINR(activeBreakdown.deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between text-[#5C5955]">
                    <span>Platform Fee</span>
                    <span className="font-semibold text-ink">{formatINR(activeBreakdown.platformFee)}</span>
                  </div>
                  <div className="flex justify-between text-[#5C5955]">
                    <span>GST (5%)</span>
                    <span className="font-semibold text-ink">{formatINR(activeBreakdown.tax)}</span>
                  </div>
                  {activeBreakdown.discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Coupon ({activeCart?.couponCode})</span>
                      <span>−{formatINR(activeBreakdown.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#F1EAE4] pt-2.5 text-base font-extrabold text-ink">
                    <span>To Pay</span>
                    <span className="text-brand-600">{formatINR(activeBreakdown.totalPayable)}</span>
                  </div>

                  {activeBreakdown.estimatedSavings > 0 && (
                    <div className="mt-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-[11px] font-semibold text-emerald-800 flex items-start gap-2">
                      <Wallet className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                      <span>
                        Estimated group savings: <strong>{formatINR(activeBreakdown.estimatedSavings)}</strong>{' '}
                        ({formatINR(activeBreakdown.soloDeliveryComparison?.deliverySaved || 0)} saved on shared delivery vs {members.length} solo orders
                        {activeBreakdown.discount > 0 ? ` + ${formatINR(activeBreakdown.discount)} coupon` : ''}).
                      </span>
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={() => setConfirmOpen(true)}
                className="btn-primary mt-5 w-full py-3.5 text-sm shadow-brand"
              >
                <CheckCircle2 className="h-4 w-4" />
                Review Consolidated Order ({formatINR(activeBreakdown?.totalPayable || 0)})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Summary Modal */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Group Order (Demo Flow)"
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <p>
              <strong>Simulation Notice:</strong> Swiggy MCP live ordering is not connected in this environment. Confirming records a clearly labeled <strong>demo simulation order</strong> — no real payment or Swiggy order is placed.
            </p>
          </div>

          <div className="rounded-2xl bg-cream p-4 space-y-2 text-xs">
            <div className="flex justify-between font-bold text-ink">
              <span>Circle</span>
              <span>{activeCircle.name}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Restaurant</span>
              <span className="font-semibold text-ink">{activeCart?.restaurantName}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Delivery Address</span>
              <span className="font-semibold text-ink">{activeCircle.hostelAddress}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Split Mode</span>
              <span className="capitalize font-semibold text-ink">{splitMode}</span>
            </div>
            <div className="flex justify-between border-t border-[#E7DDD4] pt-2 text-sm font-extrabold text-ink">
              <span>Total Payable</span>
              <span className="text-brand-600">{formatINR(activeBreakdown?.totalPayable || 0)}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase text-muted flex items-center gap-1">
              <Users className="h-3.5 w-3.5" /> Individual Shares
            </p>
            {(activeBreakdown?.memberBreakdown || []).map((m) => (
              <div key={m.userId} className="flex justify-between text-xs px-2 py-1">
                <span className="font-semibold text-ink">{m.name}</span>
                <span className="font-extrabold text-emerald-700">{formatINR(m.totalShare)}</span>
              </div>
            ))}
          </div>

          {splitMode === 'custom' && activeBreakdown?.customDifference !== 0 && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              <AlertCircle className="h-4 w-4" />
              Custom split differs from total by {formatINR(activeBreakdown.customDifference)}.
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button onClick={() => setConfirmOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              onClick={handleConfirmOrder}
              disabled={placing || (splitMode === 'custom' && activeBreakdown?.customDifference !== 0)}
              className="btn-primary flex-1"
            >
              {placing && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirm Demo Order
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
