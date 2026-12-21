import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { isMongoConnected } from '../config/db.js';
import { memoryStore } from '../services/storeService.js';

const formatUser = (u) => {
  const obj = typeof u.toObject === 'function' ? u.toObject() : { ...u };
  delete obj.password;
  obj.id = String(obj._id || obj.id);
  return obj;
};

export const getProfile = async (req, res) => {
  res.json({ success: true, user: req.user });
};

export const updateProfile = async (req, res, next) => {
  try {
    const userId = String(req.user._id || req.user.id);
    const {
      name,
      college,
      hostel,
      phone,
      defaultBudget,
      foodPreferences,
      dietaryRestrictions,
      newPassword,
      currentPassword,
    } = req.body;

    const updates = { updatedAt: new Date() };
    if (name !== undefined) updates.name = String(name).trim();
    if (college !== undefined) updates.college = String(college).trim();
    if (hostel !== undefined) updates.hostel = String(hostel).trim();
    if (phone !== undefined) updates.phone = String(phone).trim();
    if (defaultBudget !== undefined) updates.defaultBudget = Math.max(50, Number(defaultBudget));
    if (foodPreferences !== undefined) updates.foodPreferences = foodPreferences;
    if (dietaryRestrictions !== undefined) updates.dietaryRestrictions = dietaryRestrictions;

    if (isMongoConnected()) {
      const existing = await User.collection.findOne({ _id: userId });
      if (existing) {
        if (newPassword) {
          if (!currentPassword) {
            return res.status(400).json({ success: false, message: 'Current password is required to set a new password.' });
          }
          const ok = await bcrypt.compare(currentPassword, existing.password);
          if (!ok) {
            return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
          }
          updates.password = await bcrypt.hash(newPassword, 10);
        }
        await User.collection.updateOne({ _id: userId }, { $set: updates });
        const fresh = await User.collection.findOne({ _id: userId });
        return res.json({ success: true, message: 'Profile updated successfully.', user: formatUser(fresh) });
      }
    }

    const idx = memoryStore.users.findIndex((u) => String(u._id) === userId);
    if (idx === -1) return res.status(404).json({ success: false, message: 'User not found.' });

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, message: 'Current password is required to set a new password.' });
      }
      const ok = await bcrypt.compare(currentPassword, memoryStore.users[idx].password);
      if (!ok) {
        return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
      }
      updates.password = await bcrypt.hash(newPassword, 10);
    }

    memoryStore.users[idx] = { ...memoryStore.users[idx], ...updates };
    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: formatUser(memoryStore.users[idx]),
    });
  } catch (err) {
    return next(err);
  }
};
