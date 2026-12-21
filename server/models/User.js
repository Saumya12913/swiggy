import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, minlength: 6, select: false },
    college: { type: String, required: true, trim: true, default: 'IIT Bombay' },
    hostel: { type: String, trim: true, default: 'Hostel 4, Room 214' },
    phone: { type: String, trim: true, default: '' },
    defaultBudget: { type: Number, default: 250, min: 50, max: 5000 },
    foodPreferences: {
      foodType: { type: String, enum: ['Veg', 'Non-Veg', 'Both'], default: 'Both' },
      cuisines: { type: [String], default: ['North Indian', 'Biryani'] },
      spiceLevel: { type: String, enum: ['Mild', 'Medium', 'Spicy'], default: 'Medium' },
    },
    dietaryRestrictions: { type: [String], default: [] },
    avatarColor: { type: String, default: '#FC8019' },
    isDemoAccount: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.matchPassword = function matchPassword(entered) {
  return bcrypt.compare(entered, this.password);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.models.User || mongoose.model('User', userSchema);
