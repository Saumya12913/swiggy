import express from 'express';
import { body } from 'express-validator';
import {
  createGroup,
  getGroups,
  getGroupById,
  joinGroup,
  leaveGroup,
  updateGroupStatus,
  submitPreference,
  getPreferences,
} from '../controllers/groupController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { getGroupRecommendations } from '../controllers/recommendationController.js';
import {
  getCart,
  addCartItem,
  bulkReplaceCart,
  updateCartItem,
  removeCartItem,
  updateCartSettings,
} from '../controllers/cartController.js';

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Meal Circle name must be at least 2 characters.'),
    body('budgetPerPerson')
      .optional()
      .isFloat({ min: 50, max: 5000 })
      .withMessage('Budget per person must be between ₹50 and ₹5,000.'),
    body('maxParticipants')
      .optional()
      .isInt({ min: 2, max: 30 })
      .withMessage('Participants must be between 2 and 30.'),
  ],
  handleValidation,
  createGroup
);

router.get('/', getGroups);
router.post('/join', [body('joinCode').trim().notEmpty().withMessage('Join code is required.')], handleValidation, joinGroup);
router.get('/:id', getGroupById);
router.post('/:id/leave', leaveGroup);
router.put('/:id/status', updateGroupStatus);

router.post(
  '/:id/preferences',
  [
    body('foodType')
      .optional()
      .isIn(['Veg', 'Non-Veg', 'Both'])
      .withMessage('Food type must be Veg, Non-Veg, or Both.'),
    body('maximumBudget')
      .optional()
      .isFloat({ min: 50, max: 5000 })
      .withMessage('Maximum budget must be between ₹50 and ₹5,000.'),
  ],
  handleValidation,
  submitPreference
);
router.get('/:id/preferences', getPreferences);
router.get('/:id/recommendations', getGroupRecommendations);

router.get('/:id/cart', getCart);
router.post(
  '/:id/cart/items',
  [
    body('name').trim().notEmpty().withMessage('Item name is required.'),
    body('price').isFloat({ min: 1 }).withMessage('Item price must be greater than 0.'),
    body('quantity').optional().isInt({ min: 1, max: 50 }).withMessage('Quantity must be between 1 and 50.'),
  ],
  handleValidation,
  addCartItem
);
router.post('/:id/cart/bulk', bulkReplaceCart);
router.put('/:id/cart/settings', updateCartSettings);
router.put('/:id/cart/items/:itemId', updateCartItem);
router.delete('/:id/cart/items/:itemId', removeCartItem);

export default router;
