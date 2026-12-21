import {
  seedUsers,
  seedRestaurants,
  seedCircles,
  seedPreferences,
  seedCarts,
  seedOrders,
} from '../data/seedData.js';

const clone = (val) => JSON.parse(JSON.stringify(val));

export const memoryStore = {
  users: clone(seedUsers),
  restaurants: clone(seedRestaurants),
  circles: clone(seedCircles),
  preferences: clone(seedPreferences),
  carts: clone(seedCarts),
  orders: clone(seedOrders),
};

export const resetMemoryStore = () => {
  memoryStore.users = clone(seedUsers);
  memoryStore.restaurants = clone(seedRestaurants);
  memoryStore.circles = clone(seedCircles);
  memoryStore.preferences = clone(seedPreferences);
  memoryStore.carts = clone(seedCarts);
  memoryStore.orders = clone(seedOrders);
};
