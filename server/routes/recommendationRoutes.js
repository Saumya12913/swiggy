import express from 'express';
import { computeRecommendations } from '../controllers/recommendationController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/', optionalAuth, computeRecommendations);

export default router;
