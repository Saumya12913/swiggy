import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { isMongoConnected } from '../config/db.js';
import { memoryStore } from '../services/storeService.js';

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production.');
  }
  return 'campusbite_dev_jwt_secret';
};

export const signToken = (userId) =>
  jwt.sign({ id: String(userId) }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const sanitizeUser = (u) => {
  if (!u) return null;
  const obj = typeof u.toObject === 'function' ? u.toObject() : { ...u };
  delete obj.password;
  obj.id = String(obj._id || obj.id);
  return obj;
};

const findUserByIdSafe = async (id) => {
  const uid = String(id);
  if (isMongoConnected()) {
    try {
      const doc = await User.collection.findOne({ _id: uid });
      if (doc) return doc;
    } catch {
      // fall through to memory check
    }
  }
  return memoryStore.users.find((u) => String(u._id) === uid) || null;
};

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());

    const user = await findUserByIdSafe(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    }
    req.user = sanitizeUser(user);
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

export const optionalAuth = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, getJwtSecret());
      const user = await findUserByIdSafe(decoded.id);
      if (user) req.user = sanitizeUser(user);
    }
  } catch {
    // ignore optional auth errors
  }
  return next();
};
