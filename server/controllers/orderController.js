import Order from '../models/Order.js';
import GroupCart from '../models/GroupCart.js';
import MealCircle from '../models/MealCircle.js';
import { isMongoConnected } from '../config/db.js';
import { memoryStore } from '../services/storeService.js';
import { findGroupById, findPrefsByGroup, isGroupMember } from './groupController.js';
import { calculateGroupBudget } from '../services/budgetService.js';
import { placeFoodOrderViaMcp } from '../services/swiggyMcpService.js';
import { generateId, generateJoinCode } from '../utils/generateJoinCode.js';

const formatOrder = (o) => (o ? { ...o, id: String(o._id || o.id) } : null);

export const createOrder = async (req, res, next) => {
  try {
    const userId = String(req.user.id);
    const { groupId, deliveryAddress } = req.body;

    let group = null;
    let cart = null;
    let members = [{ userId, name: req.user.name, avatarColor: req.user.avatarColor || '#FC8019' }];

    if (groupId) {
      group = await findGroupById(groupId);
      if (!group) {
        return res.status(404).json({ success: false, message: 'Meal Circle not found.' });
      }
      if (!isGroupMember(group, userId)) {
        return res.status(403).json({ success: false, message: 'Join this Meal Circle before placing an order.' });
      }
      if (isMongoConnected()) {
        cart = await GroupCart.collection.findOne({ groupId: String(groupId) });
      } else {
        cart = memoryStore.carts.find((c) => String(c.groupId) === String(groupId));
      }
      if (group?.members?.length) {
        const prefs = await findPrefsByGroup(groupId);
        members = group.members.map((m) => {
          const p = prefs.find((pr) => String(pr.userId) === String(m.userId));
          return { ...m, budget: p?.maximumBudget || group.budgetPerPerson || 0 };
        });
      }
    }

    const items = cart?.items?.length ? cart.items : req.body.items || [];
    if (!items.length) {
      return res.status(400).json({ success: false, message: 'Add at least one item before confirming the order.' });
    }

    const breakdown = calculateGroupBudget({
      items,
      members,
      deliveryFee: cart?.charges?.deliveryFee ?? 39,
      platformFee: cart?.charges?.platformFee ?? 6,
      taxRate: cart?.charges?.taxRate ?? 0.05,
      couponCode: cart?.couponCode || req.body.couponCode || '',
      splitMode: cart?.splitMode || req.body.splitMode || 'item-based',
      customShares: cart?.customShares || req.body.customShares || {},
    });

    if (breakdown.splitMode === 'custom' && breakdown.customDifference !== 0) {
      return res.status(400).json({
        success: false,
        message: `Custom split contributions must equal the total payable (${breakdown.totalPayable}). Difference: ₹${breakdown.customDifference}.`,
      });
    }

    const mcpAttempt = await placeFoodOrderViaMcp({
      groupId,
      items,
      total: breakdown.totalPayable,
      deliveryAddress: deliveryAddress || group?.hostelAddress || req.user.hostel,
    });

    const myShareEntry = breakdown.memberBreakdown.find((m) => String(m.userId) === userId);
    const order = {
      _id: generateId(),
      orderCode: generateJoinCode('CB-ORD'),
      userId,
      groupId: group ? String(group._id) : null,
      groupName: group?.name || 'Personal Order',
      restaurantName: cart?.restaurantName || items[0]?.restaurantName || 'Campus Partner (Demo)',
      restaurantId: cart?.restaurantId || items[0]?.restaurantId || '',
      items: items.map((i) => ({
        name: i.name,
        restaurantName: i.restaurantName || '',
        price: i.price,
        quantity: i.quantity,
        isVeg: Boolean(i.isVeg),
        image: i.image || '/images/dish-thali.jpg',
        assignedNames: i.assignedNames || [],
      })),
      splitMode: breakdown.splitMode,
      memberBreakdown: breakdown.memberBreakdown,
      charges: {
        itemTotal: breakdown.itemTotal,
        deliveryFee: breakdown.deliveryFee,
        platformFee: breakdown.platformFee,
        tax: breakdown.tax,
        discount: breakdown.discount,
      },
      amount: breakdown.totalPayable,
      userShare: myShareEntry?.totalShare ?? breakdown.perPersonAverage,
      deliveryAddress: deliveryAddress || group?.hostelAddress || req.user.hostel || 'Main Hostel Gate',
      status: mcpAttempt.isLiveOrder ? 'Placed (Live)' : 'Confirmed (Demo)',
      source: mcpAttempt.isLiveOrder ? 'swiggy-mcp-live' : 'demo-simulation',
      isLiveOrder: Boolean(mcpAttempt.isLiveOrder),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (isMongoConnected()) {
      await Order.collection.insertOne(order);
      if (group) {
        await MealCircle.collection.updateOne(
          { _id: group._id },
          { $set: { status: 'Order placed', updatedAt: new Date() } }
        );
      }
      if (cart) {
        await GroupCart.collection.updateOne(
          { groupId: String(groupId) },
          {
            $set: {
              items: [],
              restaurantId: null,
              restaurantName: '',
              couponCode: '',
              splitMode: 'item-based',
              customShares: {},
              discount: 0,
              total: 0,
              updatedAt: new Date(),
            },
          }
        );
      }
    } else {
      memoryStore.orders.unshift(order);
      if (group) group.status = 'Order placed';
      if (cart) {
        cart.items = [];
        cart.restaurantId = null;
        cart.restaurantName = '';
        cart.couponCode = '';
        cart.splitMode = 'item-based';
        cart.customShares = {};
        cart.discount = 0;
        cart.total = 0;
      }
    }

    return res.status(201).json({
      success: true,
      message: mcpAttempt.isLiveOrder
        ? 'Live Swiggy order placed!'
        : 'Demo order confirmed! (Simulation only — no real Swiggy order placed.)',
      isLiveOrder: order.isLiveOrder,
      order: formatOrder(order),
    });
  } catch (err) {
    return next(err);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const userId = String(req.user.id);
    let orders = [];
    if (isMongoConnected()) {
      orders = await Order.collection.find({}).sort({ createdAt: -1 }).toArray();
    } else {
      orders = [...memoryStore.orders];
    }

    const mine = orders.filter(
      (o) =>
        String(o.userId) === userId ||
        (o.memberBreakdown || []).some((m) => String(m.userId) === userId)
    );
    return res.json({ success: true, orders: mine.map(formatOrder) });
  } catch (err) {
    return next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    let order = null;
    if (isMongoConnected()) {
      order = await Order.collection.findOne({ _id: String(req.params.id) });
    }
    if (!order) {
      order = memoryStore.orders.find((o) => String(o._id) === String(req.params.id));
    }
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    const userId = String(req.user.id);
    const hasAccess =
      String(order.userId) === userId ||
      (order.memberBreakdown || []).some((m) => String(m.userId) === userId);
    if (!hasAccess) {
      return res.status(403).json({ success: false, message: 'You do not have access to this order.' });
    }
    return res.json({ success: true, order: formatOrder(order) });
  } catch (err) {
    return next(err);
  }
};
