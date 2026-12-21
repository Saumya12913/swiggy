import { getDbStatus } from '../config/db.js';
import { getMcpStatus } from '../services/swiggyMcpService.js';
import { resetMemoryStore } from '../services/storeService.js';
import { seedDatabaseIfEmpty } from '../utils/seed.js';
import { isMongoConnected } from '../config/db.js';

export const getSystemStatus = (_req, res) => {
  res.json({
    success: true,
    app: 'CampusBite – Smart Group Food Assistant',
    database: getDbStatus(),
    swiggyMcp: getMcpStatus(),
    aiEngine: {
      mode: process.env.AI_PROVIDER_API_KEY ? 'hybrid-rule-based' : 'rule-based',
      label: 'Transparent Rule-Based Group Matcher',
    },
    timestamp: new Date().toISOString(),
  });
};

export const resetDemoData = async (_req, res, next) => {
  try {
    resetMemoryStore();
    if (isMongoConnected()) {
      await seedDatabaseIfEmpty({ force: true });
    }
    res.json({ success: true, message: 'Demo data reset successfully.' });
  } catch (err) {
    next(err);
  }
};
