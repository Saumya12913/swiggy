import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    cartItemId: { type: String, required: true },
    itemId: { type: String, required: true },
    restaurantId: { type: String, required: true },
    restaurantName: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    isVeg: { type: Boolean, default: true },
    image: { type: String, default: '/images/dish-thali.jpg' },
    assignedTo: { type: [String], default: [] }, // array of userIds (empty = shared by all)
    assignedNames: { type: [String], default: [] },
    addedBy: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { _id: false }
);

const groupCartSchema = new mongoose.Schema(
  {
    groupId: { type: String, required: true, unique: true, index: true },
    restaurantId: { type: String, default: null },
    restaurantName: { type: String, default: '' },
    items: { type: [cartItemSchema], default: [] },
    splitMode: { type: String, enum: ['equal', 'item-based', 'custom'], default: 'item-based' },
    customShares: { type: Map, of: Number, default: {} },
    couponCode: { type: String, default: '' },
    charges: {
      deliveryFee: { type: Number, default: 40 },
      platformFee: { type: Number, default: 6 },
      taxRate: { type: Number, default: 0.05 },
    },
    discount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.GroupCart || mongoose.model('GroupCart', groupCartSchema);
