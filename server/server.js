import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import { seedDatabaseIfEmpty } from './utils/seed.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import groupRoutes from './routes/groupRoutes.js';
import restaurantRoutes from './routes/restaurantRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import budgetRoutes from './routes/budgetRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import systemRoutes from './routes/systemRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'CampusBite – Smart Group Food Assistant API is running.',
    docs: '/api/system/status',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/budget', budgetRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/system', systemRoutes);

app.use(notFound);
app.use(errorHandler);

const start = async () => {
  const connected = await connectDB();
  if (connected) {
    await seedDatabaseIfEmpty();
  }
  app.listen(PORT, () => {
    console.log(`[Server] CampusBite API listening on http://localhost:${PORT}`);
  });
};

start();
