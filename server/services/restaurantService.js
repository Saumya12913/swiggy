import Restaurant from '../models/Restaurant.js';
import { isMongoConnected } from '../config/db.js';
import { memoryStore } from './storeService.js';
import { searchRestaurantsViaMcp, getRestaurantMenuViaMcp, getMcpStatus } from './swiggyMcpService.js';

export const listRestaurants = async ({ search = '', cuisine = '', vegOnly = false, maxPrice = null, sort = 'rating' } = {}) => {
  const mcpResult = await searchRestaurantsViaMcp(search);
  let restaurants = [];
  let dataSource = 'demo';

  if (mcpResult.ok && Array.isArray(mcpResult.data)) {
    restaurants = mcpResult.data;
    dataSource = 'swiggy-mcp';
  } else if (isMongoConnected()) {
    const docs = await Restaurant.find({}).lean();
    restaurants = docs.length ? docs : memoryStore.restaurants;
  } else {
    restaurants = [...memoryStore.restaurants];
  }

  let filtered = restaurants.map((r) => ({ ...r, id: String(r._id || r.id) }));

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.cuisine || []).some((c) => c.toLowerCase().includes(q)) ||
        (r.menuItems || []).some((m) => m.name.toLowerCase().includes(q))
    );
  }

  if (cuisine && cuisine !== 'All') {
    const c = cuisine.toLowerCase();
    filtered = filtered.filter((r) => (r.cuisine || []).some((rc) => rc.toLowerCase().includes(c)));
  }

  if (vegOnly === true || vegOnly === 'true') {
    filtered = filtered.filter((r) => r.vegOnly);
  }

  // Compute dishes within budget per restaurant
  if (maxPrice !== null && maxPrice !== undefined && Number(maxPrice) > 0) {
    const budget = Number(maxPrice);
    filtered = filtered.map((r) => ({
      ...r,
      dishesWithinBudget: (r.menuItems || []).filter((m) => m.price <= budget).length,
      minDishPrice: Math.min(...(r.menuItems || [{ price: 999 }]).map((m) => m.price)),
    }));
  } else {
    filtered = filtered.map((r) => ({
      ...r,
      dishesWithinBudget: (r.menuItems || []).length,
      minDishPrice: Math.min(...(r.menuItems || [{ price: 999 }]).map((m) => m.price)),
    }));
  }

  if (sort === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (sort === 'affordability' || sort === 'price') {
    filtered.sort((a, b) => a.costForTwo - b.costForTwo);
  } else if (sort === 'delivery') {
    filtered.sort((a, b) => parseInt(a.deliveryTime, 10) - parseInt(b.deliveryTime, 10));
  }

  return {
    dataSource,
    isDemoData: dataSource === 'demo',
    mcpStatus: getMcpStatus(),
    restaurants: filtered,
  };
};

export const getRestaurantById = async (id) => {
  const mcpMenu = await getRestaurantMenuViaMcp(id);
  if (mcpMenu.ok && mcpMenu.data) {
    return { dataSource: 'swiggy-mcp', isDemoData: false, restaurant: mcpMenu.data };
  }

  let restaurant = null;
  if (isMongoConnected()) {
    try {
      restaurant = await Restaurant.findById(id).lean();
    } catch {
      restaurant = await Restaurant.findOne({ slug: id }).lean();
    }
  }
  if (!restaurant) {
    restaurant = memoryStore.restaurants.find(
      (r) => String(r._id) === String(id) || r.slug === id
    );
  }
  if (!restaurant) return null;
  return {
    dataSource: restaurant.source || 'demo',
    isDemoData: restaurant.isDemoData !== false,
    restaurant: { ...restaurant, id: String(restaurant._id) },
  };
};
