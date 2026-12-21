import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    restaurantName: { type: String, default: '' },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    isVeg: { type: Boolean, default: true },
    image: { type: String, default: '/images/dish-thali.jpg' },
    assignedNames: { type: [String], default: [] },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderCode: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    groupId: { type: String, default: null, index: true },
    groupName: { type: String, default: '' },
    restaurantName: { type: String, required: true },
    restaurantId: { type: String, default: '' },
    items: { type: [orderItemSchema], default: [] },
    splitMode: { type: String, enum: ['equal', 'item-based', 'custom'], default: 'item-based' },
    memberBreakdown: { type: Array, default: [] },
    charges: {
      itemTotal: { type: Number, default: 0 },
      deliveryFee: { type: Number, default: 0 },
      platformFee: { type: Number, default: 0 },
      tax: { type: Number, default: 0 },
      discount: { type: Number, default: 0 },
    },
    amount: { type: Number, required: true },
    userShare: { type: Number, default: 0 },
    deliveryAddress: { type: String, default: 'Main Hostel Gate' },
    status: {
      type: String,
      enum: ['Confirmed (Demo)', 'Preparing (Demo)', 'Out for Delivery (Demo)', 'Delivered (Demo)', 'Placed (Live)'],
      default: 'Confirmed (Demo)',
    },
    source: { type: String, enum: ['demo-simulation', 'swiggy-mcp-live'], default: 'demo-simulation' },
    isLiveOrder: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
