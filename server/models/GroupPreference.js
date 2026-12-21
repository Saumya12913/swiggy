import mongoose from 'mongoose';

const groupPreferenceSchema = new mongoose.Schema(
  {
    groupId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    userName: { type: String, required: true },
    avatarColor: { type: String, default: '#FC8019' },
    foodCategory: { type: String, default: 'Main Course' },
    cuisine: { type: [String], default: ['North Indian'] },
    foodType: { type: String, enum: ['Veg', 'Non-Veg', 'Both'], default: 'Veg' },
    maximumBudget: { type: Number, required: true, min: 50, max: 5000 },
    restrictions: { type: [String], default: [] },
    specialRequests: { type: String, default: '', maxlength: 300 },
  },
  { timestamps: true }
);

groupPreferenceSchema.index({ groupId: 1, userId: 1 }, { unique: true });

export default mongoose.models.GroupPreference ||
  mongoose.model('GroupPreference', groupPreferenceSchema);
