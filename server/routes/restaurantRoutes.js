import express from 'express';
import { getRestaurants, getRestaurant, getRestaurantMenu } from '../controllers/restaurantController.js';

const router = express.Router();

router.get('/', getRestaurants);
router.get('/:id', getRestaurant);
router.get('/:id/menu', getRestaurantMenu);

export default router;
