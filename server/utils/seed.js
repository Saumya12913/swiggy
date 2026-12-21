import dotenv from 'dotenv';
import { connectDB, isMongoConnected } from '../config/db.js';
import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
import MealCircle from '../models/MealCircle.js';
import GroupPreference from '../models/GroupPreference.js';
import GroupCart from '../models/GroupCart.js';
import Order from '../models/Order.js';
import {
  seedUsers,
  seedRestaurants,
  seedCircles,
  seedPreferences,
  seedCarts,
  seedOrders,
} from '../data/seedData.js';

dotenv.config();

export const seedDatabaseIfEmpty = async ({ force = false } = {}) => {
  if (!isMongoConnected()) return { seeded: false, reason: 'MongoDB not connected' };

  const restaurantCount = await Restaurant.countDocuments();
  if (restaurantCount === 0 || force) {
    if (force) {
      await Promise.all([
        User.deleteMany({}),
        Restaurant.deleteMany({}),
        MealCircle.deleteMany({}),
        GroupPreference.deleteMany({}),
        GroupCart.deleteMany({}),
        Order.deleteMany({}),
      ]);
    }

    // Use raw collection inserts so string demo IDs & pre-hashed passwords persist cleanly
    const insertIfEmpty = async (Model, docs) => {
      const count = await Model.countDocuments();
      if (count === 0) {
        await Model.collection.insertMany(
          docs.map((d) => ({ ...d, createdAt: d.createdAt || new Date(), updatedAt: new Date() }))
        );
      }
    };

    await insertIfEmpty(User, seedUsers);
    await insertIfEmpty(Restaurant, seedRestaurants);
    await insertIfEmpty(MealCircle, seedCircles);
    await insertIfEmpty(GroupPreference, seedPreferences);
    await insertIfEmpty(GroupCart, seedCarts);
    await insertIfEmpty(Order, seedOrders);
    console.log('[Seed] MongoDB populated with CampusBite demo data.');
    return { seeded: true };
  }
  return { seeded: false, reason: 'Database already populated' };
};

// Allow running via `npm run seed`
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  connectDB().then(async (ok) => {
    if (!ok) {
      console.error('Could not connect to MongoDB to run seed script.');
      process.exit(1);
    }
    await seedDatabaseIfEmpty({ force: true });
    process.exit(0);
  });
}
