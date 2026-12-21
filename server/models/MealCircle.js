import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, default: '' },
    avatarColor: { type: String, default: '#FC8019' },
    role: { type: String, enum: ['admin', 'member'], default: 'member' },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const mealCircleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    college: { type: String, required: true, trim: true },
    hostelAddress: { type: String, trim: true, default: 'Main Hostel Gate' },
    createdBy: { type: String, required: true, index: true },
    joinCode: { type: String, required: true, unique: true, uppercase: true, index: true },
    maxParticipants: { type: Number, default: 6, min: 2, max: 30 },
    members: { type: [memberSchema], default: [] },
    budgetPerPerson: { type: Number, required: true, min: 50, max: 5000 },
    mealType: { type: String, enum: ['Breakfast', 'Lunch', 'Snacks', 'Dinner'], default: 'Dinner' },
    foodPreference: { type: String, enum: ['Veg', 'Non-Veg', 'Both'], default: 'Both' },
    dietaryRestrictions: { type: [String], default: [] },
    deliveryType: { type: String, enum: ['Delivery', 'Pickup'], default: 'Delivery' },
    selectedRestaurantId: { type: String, default: null },
    expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) },
    status: {
      type: String,
      enum: [
        'Waiting for members',
        'Collecting preferences',
        'Recommendations ready',
        'Finalizing order',
        'Order placed',
      ],
      default: 'Waiting for members',
    },
  },
  { timestamps: true }
);

export default mongoose.models.MealCircle || mongoose.model('MealCircle', mealCircleSchema);
