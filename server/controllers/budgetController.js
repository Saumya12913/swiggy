import { calculateGroupBudget } from '../services/budgetService.js';

export const calculateBudget = (req, res, next) => {
  try {
    const body = req.body || {};
    const items = Array.isArray(body.items) ? body.items : [];
    for (const item of items) {
      if (Number(item.price) < 0 || Number(item.quantity ?? 1) < 0) {
        return res.status(400).json({
          success: false,
          message: 'Item price and quantity cannot be negative.',
        });
      }
    }
    if (
      (body.deliveryFee !== undefined && Number(body.deliveryFee) < 0) ||
      (body.platformFee !== undefined && Number(body.platformFee) < 0) ||
      (body.manualDiscount !== undefined && body.manualDiscount !== null && Number(body.manualDiscount) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Fees and discounts cannot be negative.',
      });
    }
    const breakdown = calculateGroupBudget(body);
    return res.json({ success: true, ...breakdown });
  } catch (err) {
    return next(err);
  }
};
