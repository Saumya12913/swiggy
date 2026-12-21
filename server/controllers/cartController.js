import GroupCart from '../models/GroupCart.js';
import { isMongoConnected } from '../config/db.js';
import { memoryStore } from '../services/storeService.js';
import { findGroupById, findPrefsByGroup, isGroupMember } from './groupController.js';
import { calculateGroupBudget } from '../services/budgetService.js';
import { generateId } from '../utils/generateJoinCode.js';

const ensureLineIds = (items = []) =>
  items.map((item) => (item.cartItemId ? item : { ...item, cartItemId: generateId() }));

const requireMemberForCart = async (groupId, userId, res) => {
  const group = await findGroupById(groupId);
  if (!group) {
    res.status(404).json({ success: false, message: 'Meal Circle not found.' });
    return null;
  }
  if (!isGroupMember(group, userId)) {
    res.status(403).json({ success: false, message: 'Join this Meal Circle to access its group cart.' });
    return null;
  }
  return group;
};

const getOrCreateCart = async (groupId) => {
  const gid = String(groupId);
  if (isMongoConnected()) {
    let cart = await GroupCart.collection.findOne({ groupId: gid });
    if (!cart) {
      cart = {
        _id: generateId(),
        groupId: gid,
        restaurantId: null,
        restaurantName: '',
        items: [],
        splitMode: 'item-based',
        customShares: {},
        couponCode: '',
        charges: { deliveryFee: 39, platformFee: 6, taxRate: 0.05 },
        discount: 0,
        total: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await GroupCart.collection.insertOne(cart);
    }
    cart.items = ensureLineIds(cart.items || []);
    return cart;
  }

  let cart = memoryStore.carts.find((c) => String(c.groupId) === gid);
  if (!cart) {
    cart = {
      _id: generateId(),
      groupId: gid,
      restaurantId: null,
      restaurantName: '',
      items: [],
      splitMode: 'item-based',
      customShares: {},
      couponCode: '',
      charges: { deliveryFee: 39, platformFee: 6, taxRate: 0.05 },
      discount: 0,
      total: 0,
    };
    memoryStore.carts.push(cart);
  }
  cart.items = ensureLineIds(cart.items || []);
  return cart;
};

const saveCart = async (cart) => {
  cart.updatedAt = new Date();
  if (isMongoConnected()) {
    await GroupCart.collection.updateOne({ groupId: String(cart.groupId) }, { $set: cart }, { upsert: true });
  }
};

const enrichCartResponse = async (cart) => {
  const group = await findGroupById(cart.groupId);
  const prefs = group ? await findPrefsByGroup(cart.groupId) : [];
  const members = (group?.members || []).map((m) => {
    const p = prefs.find((pr) => String(pr.userId) === String(m.userId));
    return { ...m, budget: p?.maximumBudget || group?.budgetPerPerson || 0 };
  });

  const breakdown = calculateGroupBudget({
    items: cart.items || [],
    members,
    deliveryFee: cart.charges?.deliveryFee ?? 39,
    platformFee: cart.charges?.platformFee ?? 6,
    taxRate: cart.charges?.taxRate ?? 0.05,
    couponCode: cart.couponCode || '',
    splitMode: cart.splitMode || 'item-based',
    customShares: cart.customShares || {},
  });

  cart.discount = breakdown.discount;
  cart.total = breakdown.totalPayable;

  return {
    cart: { ...cart, id: String(cart._id || cart.groupId) },
    group: group ? { ...group, id: String(group._id) } : null,
    breakdown,
  };
};

export const getCart = async (req, res, next) => {
  try {
    const group = await requireMemberForCart(req.params.id, req.user.id, res);
    if (!group) return undefined;
    const cart = await getOrCreateCart(req.params.id);
    const payload = await enrichCartResponse(cart);
    return res.json({ success: true, ...payload });
  } catch (err) {
    return next(err);
  }
};

export const addCartItem = async (req, res, next) => {
  try {
    const group = await requireMemberForCart(req.params.id, req.user.id, res);
    if (!group) return undefined;

    const cart = await getOrCreateCart(req.params.id);
    const {
      itemId,
      restaurantId,
      restaurantName,
      name,
      price,
      quantity = 1,
      isVeg = true,
      image = '/images/dish-thali.jpg',
      assignedTo = [],
      assignedNames = [],
      notes = '',
      replaceAll = false,
      deliveryFee,
    } = req.body;

    const numericPrice = Number(price);
    const numericQty = Number(quantity);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({ success: false, message: 'Item price must be greater than ₹0.' });
    }
    if (!Number.isFinite(numericQty) || numericQty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1.' });
    }

    // Enforce single-restaurant cart integrity unless caller explicitly confirms replaceAll
    if (
      !replaceAll &&
      restaurantId &&
      cart.items.length > 0 &&
      cart.restaurantId &&
      String(cart.restaurantId) !== String(restaurantId)
    ) {
      return res.status(409).json({
        success: false,
        conflict: 'restaurant_mismatch',
        currentRestaurantName: cart.restaurantName,
        newRestaurantName: restaurantName || 'another restaurant',
        message: `Your group cart has items from "${cart.restaurantName}". Replace cart to order from "${restaurantName}"?`,
      });
    }

    if (replaceAll) {
      cart.items = [];
      cart.couponCode = '';
    }

    const normalizedAssign = Array.isArray(assignedTo) ? [...assignedTo].map(String).sort() : [];
    const existingIdx = cart.items.findIndex((i) => {
      const rowAssign = [...(i.assignedTo || [])].map(String).sort();
      return String(i.itemId) === String(itemId) && JSON.stringify(rowAssign) === JSON.stringify(normalizedAssign);
    });

    if (existingIdx >= 0) {
      cart.items[existingIdx].quantity += Math.floor(numericQty);
    } else {
      cart.items.push({
        cartItemId: generateId(),
        itemId: itemId || generateId(),
        restaurantId: restaurantId || cart.restaurantId || '',
        restaurantName: restaurantName || cart.restaurantName || 'Campus Partner (Demo)',
        name,
        price: numericPrice,
        quantity: Math.floor(numericQty),
        isVeg: Boolean(isVeg),
        image,
        assignedTo: normalizedAssign,
        assignedNames: Array.isArray(assignedNames) ? assignedNames : [],
        addedBy: String(req.user.id),
        notes,
      });
    }

    if (restaurantId) cart.restaurantId = restaurantId;
    if (restaurantName) cart.restaurantName = restaurantName;
    if (deliveryFee !== undefined && Number(deliveryFee) >= 0) {
      cart.charges = { ...cart.charges, deliveryFee: Number(deliveryFee) };
    }

    await saveCart(cart);
    const payload = await enrichCartResponse(cart);
    return res.status(201).json({ success: true, message: `${name} added to group cart.`, ...payload });
  } catch (err) {
    return next(err);
  }
};

export const bulkReplaceCart = async (req, res, next) => {
  try {
    const group = await requireMemberForCart(req.params.id, req.user.id, res);
    if (!group) return undefined;

    const cart = await getOrCreateCart(req.params.id);
    const { restaurantId, restaurantName, deliveryFee = 39, items = [] } = req.body;

    cart.restaurantId = restaurantId || cart.restaurantId;
    cart.restaurantName = restaurantName || cart.restaurantName;
    cart.charges = { ...cart.charges, deliveryFee: Math.max(0, Number(deliveryFee) || 0) };
    cart.couponCode = '';
    cart.customShares = {};
    cart.items = items.map((i) => ({
      cartItemId: generateId(),
      itemId: i.itemId || generateId(),
      restaurantId: i.restaurantId || restaurantId || '',
      restaurantName: i.restaurantName || restaurantName || '',
      name: i.name,
      price: Math.max(1, Number(i.price) || 1),
      quantity: Math.max(1, Math.floor(Number(i.quantity) || 1)),
      isVeg: Boolean(i.isVeg),
      image: i.image || '/images/dish-thali.jpg',
      assignedTo: i.assignedTo || (i.memberId ? [String(i.memberId)] : []),
      assignedNames: i.assignedNames || (i.memberName ? [i.memberName] : []),
      addedBy: String(req.user.id),
      notes: i.notes || '',
    }));

    await saveCart(cart);
    const payload = await enrichCartResponse(cart);
    return res.json({ success: true, message: 'Recommended dishes loaded into Group Cart!', ...payload });
  } catch (err) {
    return next(err);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const group = await requireMemberForCart(req.params.id, req.user.id, res);
    if (!group) return undefined;

    const cart = await getOrCreateCart(req.params.id);
    const targetKey = String(req.params.itemId);
    const { quantity, assignedTo, assignedNames, notes } = req.body;

    // Match unique cartItemId first; fallback to itemId only for legacy callers
    let idx = cart.items.findIndex((i) => String(i.cartItemId) === targetKey);
    if (idx === -1) {
      idx = cart.items.findIndex((i) => String(i.itemId) === targetKey);
    }
    if (idx === -1) return res.status(404).json({ success: false, message: 'Cart item not found.' });

    if (quantity !== undefined) {
      const q = Number(quantity);
      if (!Number.isFinite(q)) {
        return res.status(400).json({ success: false, message: 'Invalid quantity.' });
      }
      if (q <= 0) {
        cart.items.splice(idx, 1);
      } else {
        cart.items[idx].quantity = Math.floor(q);
      }
    }
    if (cart.items[idx]) {
      if (assignedTo !== undefined) cart.items[idx].assignedTo = assignedTo.map(String);
      if (assignedNames !== undefined) cart.items[idx].assignedNames = assignedNames;
      if (notes !== undefined) cart.items[idx].notes = notes;
    }

    if (cart.items.length === 0) {
      cart.restaurantId = null;
      cart.restaurantName = '';
    }

    await saveCart(cart);
    const payload = await enrichCartResponse(cart);
    return res.json({ success: true, ...payload });
  } catch (err) {
    return next(err);
  }
};

export const removeCartItem = async (req, res, next) => {
  try {
    const group = await requireMemberForCart(req.params.id, req.user.id, res);
    if (!group) return undefined;

    const cart = await getOrCreateCart(req.params.id);
    const targetKey = String(req.params.itemId);

    const byLineIdx = cart.items.findIndex((i) => String(i.cartItemId) === targetKey);
    if (byLineIdx >= 0) {
      cart.items.splice(byLineIdx, 1);
    } else {
      const byItemIdx = cart.items.findIndex((i) => String(i.itemId) === targetKey);
      if (byItemIdx >= 0) cart.items.splice(byItemIdx, 1);
    }

    if (cart.items.length === 0) {
      cart.restaurantId = null;
      cart.restaurantName = '';
    }

    await saveCart(cart);
    const payload = await enrichCartResponse(cart);
    return res.json({ success: true, message: 'Item removed.', ...payload });
  } catch (err) {
    return next(err);
  }
};

export const updateCartSettings = async (req, res, next) => {
  try {
    const group = await requireMemberForCart(req.params.id, req.user.id, res);
    if (!group) return undefined;

    const cart = await getOrCreateCart(req.params.id);
    const { splitMode, customShares, couponCode } = req.body;
    if (splitMode && ['equal', 'item-based', 'custom'].includes(splitMode)) {
      cart.splitMode = splitMode;
    }
    if (customShares !== undefined && typeof customShares === 'object' && customShares !== null) {
      const sanitized = {};
      Object.entries(customShares).forEach(([k, v]) => {
        sanitized[k] = Math.max(0, Math.round(Number(v) || 0));
      });
      cart.customShares = sanitized;
    }
    if (couponCode !== undefined) {
      cart.couponCode = String(couponCode).trim().toUpperCase();
    }
    await saveCart(cart);
    const payload = await enrichCartResponse(cart);
    return res.json({ success: true, ...payload });
  } catch (err) {
    return next(err);
  }
};
