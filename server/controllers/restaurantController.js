import { listRestaurants, getRestaurantById } from '../services/restaurantService.js';

export const getRestaurants = async (req, res, next) => {
  try {
    const { search, cuisine, vegOnly, maxPrice, sort } = req.query;
    const result = await listRestaurants({ search, cuisine, vegOnly, maxPrice, sort });
    return res.json({ success: true, ...result });
  } catch (err) {
    return next(err);
  }
};

export const getRestaurant = async (req, res, next) => {
  try {
    const result = await getRestaurantById(req.params.id);
    if (!result) return res.status(404).json({ success: false, message: 'Restaurant not found.' });
    return res.json({ success: true, ...result });
  } catch (err) {
    return next(err);
  }
};

export const getRestaurantMenu = async (req, res, next) => {
  try {
    const result = await getRestaurantById(req.params.id);
    if (!result) return res.status(404).json({ success: false, message: 'Restaurant not found.' });
    return res.json({
      success: true,
      dataSource: result.dataSource,
      isDemoData: result.isDemoData,
      restaurantName: result.restaurant.name,
      menuItems: result.restaurant.menuItems || [],
    });
  } catch (err) {
    return next(err);
  }
};
