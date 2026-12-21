import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { isMongoConnected } from '../config/db.js';
import { memoryStore } from '../services/storeService.js';
import { signToken } from '../middleware/auth.js';
import { generateId } from '../utils/generateJoinCode.js';

const AVATAR_COLORS = ['#FC8019', '#16A34A', '#2563EB', '#9333EA', '#E11D48', '#0D9488'];

const formatUser = (u) => {
  const obj = typeof u.toObject === 'function' ? u.toObject() : { ...u };
  delete obj.password;
  obj.id = String(obj._id || obj.id);
  return obj;
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, college, hostel } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    if (isMongoConnected()) {
      const existing = await User.collection.findOne({ email: normalizedEmail });
      if (existing) {
        return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
      }
      const passwordHash = await bcrypt.hash(password, 10);
      const newUser = {
        _id: generateId(),
        name: name.trim(),
        email: normalizedEmail,
        password: passwordHash,
        college: college?.trim() || 'Campus University',
        hostel: hostel?.trim() || 'Main Hostel',
        phone: '',
        defaultBudget: 250,
        foodPreferences: { foodType: 'Both', cuisines: ['North Indian', 'Biryani'], spiceLevel: 'Medium' },
        dietaryRestrictions: [],
        avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
        isDemoAccount: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await User.collection.insertOne(newUser);
      const token = signToken(newUser._id);
      return res.status(201).json({ success: true, token, user: formatUser(newUser) });
    }

    const exists = memoryStore.users.find((u) => u.email === normalizedEmail);
    if (exists) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = {
      _id: generateId(),
      name: name.trim(),
      email: normalizedEmail,
      password: passwordHash,
      college: college?.trim() || 'Campus University',
      hostel: hostel?.trim() || 'Main Hostel',
      phone: '',
      defaultBudget: 250,
      foodPreferences: { foodType: 'Both', cuisines: ['North Indian', 'Biryani'], spiceLevel: 'Medium' },
      dietaryRestrictions: [],
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      isDemoAccount: false,
      createdAt: new Date(),
    };
    memoryStore.users.push(newUser);
    const token = signToken(newUser._id);
    return res.status(201).json({ success: true, token, user: formatUser(newUser) });
  } catch (err) {
    return next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    let user = null;
    if (isMongoConnected()) {
      user = await User.collection.findOne({ email: normalizedEmail });
    }
    if (!user) {
      user = memoryStore.users.find((u) => u.email === normalizedEmail);
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signToken(String(user._id));
    return res.json({ success: true, token, user: formatUser(user) });
  } catch (err) {
    return next(err);
  }
};

export const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

export const listDemoAccounts = (_req, res) => {
  res.json({
    success: true,
    accounts: memoryStore.users
      .filter((u) => u.isDemoAccount)
      .map((u) => ({
        name: u.name,
        email: u.email,
        college: u.college,
        defaultBudget: u.defaultBudget,
        foodType: u.foodPreferences?.foodType || 'Both',
        avatarColor: u.avatarColor,
      })),
  });
};
