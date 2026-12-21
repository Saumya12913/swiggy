import express from 'express';
import { getSystemStatus, resetDemoData } from '../controllers/systemController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/status', getSystemStatus);
router.post(
  '/reset-demo',
  protect,
  (req, res, next) => {
    if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEMO_RESET !== 'true') {
      return res.status(403).json({
        success: false,
        message: 'Demo reset is disabled in production.',
      });
    }
    return next();
  },
  resetDemoData
);

export default router;
