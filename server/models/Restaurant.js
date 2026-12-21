import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 1 },
    category: { type: String, default: 'Recommended' },
    cuisine: { type: String, default: 'North Indian' },
    isVeg: { type: Boolean, default: true },
    isBestseller: { type: Boolean, default: false },
    serves: { type: Number, default: 1 },
    rating: { type: Number, default: 4.3 },
    tags: { type: [String], default: [] },
    image: { type: String, default: '/images/dish-thali.jpg' },
    discountPercent: { type: Number, default: 0 },
  },
  { _id: false }
);

const restaurantSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    cuisine: { type: [String], default: [] },
    rating: { type: Number, default: 4.2 },
    reviewCount: { type: Number, default: 250 },
    deliveryTime: { type: String, default: '25-30 mins' },
    deliveryFee: { type: Number, default: 35 },
    minOrderValue: { type: Number, default: 199 },
    costForTwo: { type: Number, default: 350 },
    priceRange: { type: String, enum: ['₹', '₹₹', '₹₹₹'], default: '₹₹' },
    vegOnly: { type: Boolean, default: false },
    hasNonVeg: { type: Boolean, default: true },
    distance: { type: String, default: '1.2 km' },
    campusTag: { type: String, default: 'Student Favourite' },
    offerText: { type: String, default: '' },
    image: { type: String, default: '/images/dish-biryani.jpg' },
    menuItems: { type: [menuItemSchema], default: [] },
    source: { type: String, enum: ['demo', 'swiggy-mcp'], default: 'demo' },
    isDemoData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Restaurant || mongoose.model('Restaurant', restaurantSchema);
