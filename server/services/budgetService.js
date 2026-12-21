import { DEMO_COUPONS } from '../data/seedData.js';

const roundMoney = (val) => Math.round(Number(val) || 0);

export const findCoupon = (code) => {
  if (!code) return null;
  const normalized = String(code).trim().toUpperCase();
  return DEMO_COUPONS.find((c) => c.code === normalized) || null;
};

export const computeDiscount = (itemTotal, deliveryFee, couponCode) => {
  const normalized = String(couponCode || '').trim().toUpperCase();
  const coupon = findCoupon(normalized);
  if (!coupon) {
    return {
      discount: 0,
      appliedCoupon: null,
      message: normalized ? `Invalid coupon code "${normalized}".` : '',
    };
  }
  if (itemTotal < coupon.minOrder) {
    return {
      discount: 0,
      appliedCoupon: null,
      message: `Add ₹${coupon.minOrder - itemTotal} more to use ${coupon.code}.`,
    };
  }
  if (coupon.discountType === 'flat') {
    return { discount: Math.min(coupon.value, itemTotal), appliedCoupon: coupon, message: `${coupon.code} applied!` };
  }
  if (coupon.discountType === 'percent') {
    const pct = Math.round((itemTotal * coupon.value) / 100);
    return { discount: Math.min(pct, coupon.maxDiscount || pct), appliedCoupon: coupon, message: `${coupon.code} applied!` };
  }
  if (coupon.discountType === 'delivery') {
    return { discount: deliveryFee, appliedCoupon: coupon, message: `${coupon.code} applied — Free Delivery!` };
  }
  return { discount: 0, appliedCoupon: null, message: '' };
};

/**
 * Reconciles rounded integer member shares so:
 *  - Every member share is >= 0
 *  - sum(memberShares) === totalPayable EXACTLY
 */
const reconcileShares = (entries, totalPayable) => {
  let sum = entries.reduce((s, e) => s + e.totalShare, 0);
  let diff = totalPayable - sum;
  if (diff === 0) return;

  // Prefer adjusting the member(s) with the largest positive subtotal so nobody goes negative
  const order = [...entries].sort((a, b) => b.totalShare - a.totalShare);
  for (let i = 0; i < order.length && diff !== 0; i += 1) {
    const entry = order[i];
    if (diff > 0) {
      entry.totalShare += diff;
      entry.sharedCharges += diff;
      diff = 0;
    } else {
      const canSubtract = Math.min(entry.totalShare, -diff);
      entry.totalShare -= canSubtract;
      entry.sharedCharges -= canSubtract;
      diff += canSubtract;
    }
  }
};

/**
 * Transparent Group Cost Splitter
 * Supports:
 *  - equal: splits final payable evenly across all members
 *  - item-based: assigns each item's cost to its assigned members (unassigned items split across all),
 *                then shares delivery, platform fee, tax & discounts proportionally or equally
 *  - custom: uses user-provided custom amounts and computes remaining balance warning
 */
export const calculateGroupBudget = ({
  items = [],
  members = [],
  deliveryFee = 40,
  platformFee = 6,
  taxRate = 0.05,
  couponCode = '',
  manualDiscount = null,
  splitMode = 'item-based',
  customShares = {},
}) => {
  const normalizedMembers =
    members.length > 0
      ? members.map((m) => ({
          userId: String(m.userId || m._id || m.id || m.name),
          name: m.name || 'Student',
          avatarColor: m.avatarColor || '#FC8019',
          budget: Number(m.budget || m.maximumBudget || 0),
        }))
      : [{ userId: 'solo', name: 'You', avatarColor: '#FC8019', budget: 0 }];

  const sanitizedItems = items.filter((item) => Number(item.price) >= 0 && Number(item.quantity ?? 1) > 0);
  const itemTotal = Math.max(
    0,
    Math.round(
      sanitizedItems.reduce((sum, item) => sum + Math.max(0, Number(item.price || 0)) * Math.max(0, Number(item.quantity || 1)), 0)
    )
  );
  const safeDelivery = sanitizedItems.length > 0 ? Math.max(0, Number(deliveryFee || 0)) : 0;
  const safePlatform = sanitizedItems.length > 0 ? Math.max(0, Number(platformFee || 0)) : 0;
  const safeTaxRate = Math.max(0, Math.min(0.5, Number(taxRate || 0)));
  const tax = sanitizedItems.length > 0 ? Math.round(itemTotal * safeTaxRate) : 0;

  let discount = 0;
  let appliedCoupon = null;
  let couponMessage = '';

  if (manualDiscount !== null && manualDiscount !== undefined && Number(manualDiscount) >= 0 && !couponCode) {
    discount = Math.min(Math.max(0, Number(manualDiscount)), itemTotal + safeDelivery);
  } else if (couponCode) {
    const res = computeDiscount(itemTotal, safeDelivery, couponCode);
    discount = Math.max(0, res.discount);
    appliedCoupon = res.appliedCoupon;
    couponMessage = res.message;
  }

  const totalPayable = Math.max(0, Math.round(itemTotal + safeDelivery + safePlatform + tax - discount));
  const fixedFeesTotal = safeDelivery + safePlatform + tax;
  const sharedChargesTotal = fixedFeesTotal - discount;
  const count = normalizedMembers.length;

  const memberMap = {};
  normalizedMembers.forEach((m) => {
    memberMap[m.userId] = {
      userId: m.userId,
      name: m.name,
      avatarColor: m.avatarColor,
      itemSubtotal: 0,
      sharedCharges: 0,
      totalShare: 0,
      items: [],
      budget: m.budget,
      withinBudget: true,
    };
  });

  if (splitMode === 'equal') {
    const baseItem = Math.floor(itemTotal / count);
    const baseCharges = Math.floor(sharedChargesTotal / count);

    normalizedMembers.forEach((m, idx) => {
      const shareItem = idx === 0 ? baseItem + (itemTotal - baseItem * count) : baseItem;
      const shareCharges = idx === 0 ? baseCharges + (sharedChargesTotal - baseCharges * count) : baseCharges;
      memberMap[m.userId].itemSubtotal = Math.max(0, shareItem);
      memberMap[m.userId].sharedCharges = shareCharges;
      memberMap[m.userId].totalShare = Math.max(0, shareItem + shareCharges);
    });
    reconcileShares(Object.values(memberMap), totalPayable);
  } else if (splitMode === 'custom') {
    let customTotal = 0;
    normalizedMembers.forEach((m) => {
      const val = Math.max(0, roundMoney(customShares[m.userId] ?? 0));
      memberMap[m.userId].totalShare = val;
      memberMap[m.userId].itemSubtotal = val;
      customTotal += val;
    });
    // Attach difference metadata
    const customDifference = totalPayable - customTotal;
    const memberBreakdown = normalizedMembers.map((m) => {
      const entry = memberMap[m.userId];
      entry.withinBudget = entry.budget > 0 ? entry.totalShare <= entry.budget : true;
      return entry;
    });

    const soloDeliveryTotal = safeDelivery * count;
    const estimatedSavings = count > 1 && items.length > 0 ? Math.max(0, soloDeliveryTotal - safeDelivery + discount) : 0;

    return {
      splitMode,
      itemTotal,
      deliveryFee: safeDelivery,
      platformFee: safePlatform,
      tax,
      discount,
      appliedCoupon,
      couponMessage,
      totalPayable,
      customTotal,
      customDifference,
      perPersonAverage: count > 0 ? Math.round(totalPayable / count) : 0,
      soloDeliveryComparison: count > 1 ? { soloDeliveryTotal, groupDeliveryFee: safeDelivery, deliverySaved: Math.max(0, soloDeliveryTotal - safeDelivery), discountSaved: discount } : null,
      estimatedSavings,
      memberBreakdown,
      availableCoupons: DEMO_COUPONS,
    };
  } else {
    // item-based split
    sanitizedItems.forEach((item) => {
      const lineTotal = Math.max(0, Number(item.price || 0)) * Math.max(0, Number(item.quantity || 1));
      const validAssignees = (item.assignedTo || []).filter((id) => memberMap[String(id)]);
      const targets = validAssignees.length > 0 ? validAssignees.map(String) : normalizedMembers.map((m) => m.userId);
      const perTarget = lineTotal / targets.length;
      targets.forEach((uid) => {
        memberMap[uid].itemSubtotal += perTarget;
        memberMap[uid].items.push({
          name: item.name,
          quantity: item.quantity,
          splitWith: targets.length,
          amount: Math.round(perTarget),
        });
      });
    });

    // Split fixed fees (delivery + platform + tax) equally; allocate discounts proportionally to item subtotals
    const feePerMember = count > 0 ? fixedFeesTotal / count : 0;
    normalizedMembers.forEach((m) => {
      const entry = memberMap[m.userId];
      const discountShare = itemTotal > 0 ? (entry.itemSubtotal / itemTotal) * discount : 0;
      entry.itemSubtotal = Math.round(entry.itemSubtotal);
      entry.sharedCharges = Math.round(feePerMember - discountShare);
      entry.totalShare = Math.max(0, entry.itemSubtotal + entry.sharedCharges);
    });
    reconcileShares(Object.values(memberMap), totalPayable);
  }

  const memberBreakdown = normalizedMembers.map((m) => {
    const entry = memberMap[m.userId];
    entry.withinBudget = entry.budget > 0 ? entry.totalShare <= entry.budget : true;
    return entry;
  });

  const soloDeliveryTotal = safeDelivery * count;
  const deliverySaved = count > 1 && items.length > 0 ? Math.max(0, soloDeliveryTotal - safeDelivery) : 0;
  const estimatedSavings = count > 1 && items.length > 0 ? deliverySaved + discount : 0;

  return {
    splitMode,
    itemTotal,
    deliveryFee: safeDelivery,
    platformFee: safePlatform,
    tax,
    discount,
    appliedCoupon,
    couponMessage,
    totalPayable,
    customDifference: 0,
    perPersonAverage: count > 0 ? Math.round(totalPayable / count) : 0,
    soloDeliveryComparison: count > 1 ? { soloDeliveryTotal, groupDeliveryFee: safeDelivery, deliverySaved, discountSaved: discount } : null,
    estimatedSavings,
    memberBreakdown,
    availableCoupons: DEMO_COUPONS,
  };
};
