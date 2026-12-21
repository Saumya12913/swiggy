import MealCircle from '../models/MealCircle.js';
import GroupPreference from '../models/GroupPreference.js';
import GroupCart from '../models/GroupCart.js';
import { isMongoConnected } from '../config/db.js';
import { memoryStore } from '../services/storeService.js';
import { generateJoinCode, generateId } from '../utils/generateJoinCode.js';

const VALID_STATUSES = [
  'Waiting for members',
  'Collecting preferences',
  'Recommendations ready',
  'Finalizing order',
  'Order placed',
];

const formatGroup = (g) => (g ? { ...g, id: String(g._id || g.id) } : null);

export const isGroupMember = (group, userId) =>
  Boolean(group && (group.members || []).some((m) => String(m.userId) === String(userId)));

export const findGroupById = async (id) => {
  if (isMongoConnected()) {
    const doc = await MealCircle.collection.findOne({ _id: String(id) });
    if (doc) return doc;
  }
  return memoryStore.circles.find((c) => String(c._id) === String(id)) || null;
};

export const findPrefsByGroup = async (groupId) => {
  if (isMongoConnected()) {
    const docs = await GroupPreference.collection.find({ groupId: String(groupId) }).toArray();
    if (docs) return docs;
  }
  return memoryStore.preferences.filter((p) => String(p.groupId) === String(groupId));
};

export const createGroup = async (req, res, next) => {
  try {
    const user = req.user;
    const {
      name,
      college,
      hostelAddress,
      maxParticipants = 6,
      budgetPerPerson = 250,
      mealType = 'Dinner',
      foodPreference = 'Both',
      dietaryRestrictions = [],
      deliveryType = 'Delivery',
    } = req.body;

    const parsedMax = Number(maxParticipants);
    if (!Number.isFinite(parsedMax) || parsedMax < 2 || parsedMax > 30) {
      return res.status(400).json({ success: false, message: 'Participants must be between 2 and 30.' });
    }
    const parsedBudget = Number(budgetPerPerson);
    if (!Number.isFinite(parsedBudget) || parsedBudget < 50 || parsedBudget > 5000) {
      return res.status(400).json({ success: false, message: 'Budget per person must be between ₹50 and ₹5,000.' });
    }

    const groupId = generateId();
    const joinCode = generateJoinCode('CB');

    const group = {
      _id: groupId,
      name: String(name).trim(),
      college: String(college || user.college || 'Campus University').trim(),
      hostelAddress: String(hostelAddress || user.hostel || 'Main Hostel Gate').trim(),
      createdBy: String(user.id),
      joinCode,
      maxParticipants: Math.floor(parsedMax),
      members: [
        {
          userId: String(user.id),
          name: user.name,
          email: user.email,
          avatarColor: user.avatarColor || '#FC8019',
          role: 'admin',
          joinedAt: new Date(),
        },
      ],
      budgetPerPerson: Math.round(parsedBudget),
      mealType,
      foodPreference,
      dietaryRestrictions: Array.isArray(dietaryRestrictions) ? dietaryRestrictions : [],
      deliveryType,
      selectedRestaurantId: null,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      status: 'Waiting for members',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const emptyCart = {
      _id: generateId(),
      groupId,
      restaurantId: null,
      restaurantName: '',
      items: [],
      splitMode: 'item-based',
      customShares: {},
      couponCode: '',
      charges: { deliveryFee: 39, platformFee: 6, taxRate: 0.05 },
      discount: 0,
      total: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (isMongoConnected()) {
      await MealCircle.collection.insertOne(group);
      await GroupCart.collection.insertOne(emptyCart);
    } else {
      memoryStore.circles.unshift(group);
      memoryStore.carts.push(emptyCart);
    }

    return res.status(201).json({ success: true, group: formatGroup(group) });
  } catch (err) {
    return next(err);
  }
};

export const getGroups = async (req, res, next) => {
  try {
    const userId = String(req.user.id);
    let all = [];
    if (isMongoConnected()) {
      all = await MealCircle.collection.find({}).sort({ createdAt: -1 }).toArray();
    } else {
      all = [...memoryStore.circles];
    }
    const mine = all.filter((g) => (g.members || []).some((m) => String(m.userId) === userId));
    return res.json({
      success: true,
      groups: mine.map(formatGroup),
      discoverableGroups: all
        .filter((g) => !(g.members || []).some((m) => String(m.userId) === userId) && g.status !== 'Order placed')
        .slice(0, 4)
        .map((g) => ({
          id: String(g._id),
          name: g.name,
          joinCode: g.joinCode,
          college: g.college,
          mealType: g.mealType,
          budgetPerPerson: g.budgetPerPerson,
          memberCount: g.members?.length || 0,
          maxParticipants: g.maxParticipants,
        })),
    });
  } catch (err) {
    return next(err);
  }
};

export const getGroupById = async (req, res, next) => {
  try {
    const group = await findGroupById(req.params.id);
    if (!group) return res.status(404).json({ success: false, message: 'Meal Circle not found.' });
    if (!isGroupMember(group, req.user.id)) {
      return res.status(403).json({ success: false, message: 'You must join this Meal Circle to view it.' });
    }
    const preferences = await findPrefsByGroup(group._id);
    return res.json({
      success: true,
      group: formatGroup(group),
      preferences: preferences.map((p) => ({ ...p, id: String(p._id) })),
    });
  } catch (err) {
    return next(err);
  }
};

export const joinGroup = async (req, res, next) => {
  try {
    const code = String(req.body.joinCode || '').trim().toUpperCase();
    if (!code) return res.status(400).json({ success: false, message: 'Please enter a valid join code.' });

    let group = null;
    if (isMongoConnected()) {
      group = await MealCircle.collection.findOne({ joinCode: code });
    } else {
      group = memoryStore.circles.find((c) => c.joinCode === code);
    }

    if (!group) {
      return res.status(404).json({ success: false, message: `No Meal Circle found with code "${code}".` });
    }

    if (group.expiresAt && new Date(group.expiresAt).getTime() < Date.now()) {
      return res.status(410).json({ success: false, message: `Invitation code "${code}" has expired.` });
    }

    const userId = String(req.user.id);
    const alreadyIn = (group.members || []).some((m) => String(m.userId) === userId);
    if (alreadyIn) {
      return res.status(409).json({
        success: false,
        alreadyMember: true,
        message: 'You are already a member of this Meal Circle.',
        group: formatGroup(group),
      });
    }

    if ((group.members || []).length >= group.maxParticipants) {
      return res.status(400).json({ success: false, message: 'This Meal Circle has reached its participant limit.' });
    }

    const newMember = {
      userId,
      name: req.user.name,
      email: req.user.email,
      avatarColor: req.user.avatarColor || '#FC8019',
      role: 'member',
      joinedAt: new Date(),
    };

    const nextMembers = [...(group.members || []), newMember];
    const nextStatus =
      group.status === 'Waiting for members' && nextMembers.length >= 2
        ? 'Collecting preferences'
        : group.status;

    if (isMongoConnected()) {
      await MealCircle.collection.updateOne(
        { _id: group._id },
        { $set: { members: nextMembers, status: nextStatus, updatedAt: new Date() } }
      );
      group = await MealCircle.collection.findOne({ _id: group._id });
    } else {
      group.members = nextMembers;
      group.status = nextStatus;
      group.updatedAt = new Date();
    }

    return res.json({
      success: true,
      message: `Joined "${group.name}" successfully!`,
      group: formatGroup(group),
    });
  } catch (err) {
    return next(err);
  }
};

export const leaveGroup = async (req, res, next) => {
  try {
    const group = await findGroupById(req.params.id);
    if (!group) return res.status(404).json({ success: false, message: 'Meal Circle not found.' });
    if (!isGroupMember(group, req.user.id)) {
      return res.status(403).json({ success: false, message: 'You are not a member of this Meal Circle.' });
    }

    const userId = String(req.user.id);
    const nextMembers = (group.members || []).filter((m) => String(m.userId) !== userId);

    if (isMongoConnected()) {
      await MealCircle.collection.updateOne(
        { _id: group._id },
        { $set: { members: nextMembers, updatedAt: new Date() } }
      );
      await GroupPreference.collection.deleteOne({ groupId: String(group._id), userId });
    } else {
      group.members = nextMembers;
      memoryStore.preferences = memoryStore.preferences.filter(
        (p) => !(String(p.groupId) === String(group._id) && String(p.userId) === userId)
      );
    }

    return res.json({ success: true, message: 'Left Meal Circle.' });
  } catch (err) {
    return next(err);
  }
};

export const updateGroupStatus = async (req, res, next) => {
  try {
    const { status, selectedRestaurantId } = req.body;
    const group = await findGroupById(req.params.id);
    if (!group) return res.status(404).json({ success: false, message: 'Meal Circle not found.' });
    if (!isGroupMember(group, req.user.id)) {
      return res.status(403).json({ success: false, message: 'Only Meal Circle members can update status.' });
    }

    const updates = { updatedAt: new Date() };
    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status value.' });
      }
      updates.status = status;
    }
    if (selectedRestaurantId !== undefined) updates.selectedRestaurantId = selectedRestaurantId;

    if (isMongoConnected()) {
      await MealCircle.collection.updateOne({ _id: group._id }, { $set: updates });
      const fresh = await MealCircle.collection.findOne({ _id: group._id });
      return res.json({ success: true, group: formatGroup(fresh) });
    }

    Object.assign(group, updates);
    return res.json({ success: true, group: formatGroup(group) });
  } catch (err) {
    return next(err);
  }
};

export const submitPreference = async (req, res, next) => {
  try {
    const group = await findGroupById(req.params.id);
    if (!group) return res.status(404).json({ success: false, message: 'Meal Circle not found.' });
    if (!isGroupMember(group, req.user.id)) {
      return res.status(403).json({ success: false, message: 'Join this Meal Circle before submitting preferences.' });
    }

    const userId = String(req.user.id);
    const {
      foodCategory = 'Main Course',
      cuisine = ['North Indian'],
      foodType = 'Veg',
      maximumBudget,
      restrictions = [],
      specialRequests = '',
    } = req.body;

    const rawBudget = maximumBudget !== undefined ? Number(maximumBudget) : Number(group.budgetPerPerson || 250);
    if (!Number.isFinite(rawBudget) || rawBudget < 50 || rawBudget > 5000) {
      return res.status(400).json({ success: false, message: 'Maximum budget must be between ₹50 and ₹5,000.' });
    }

    const payload = {
      groupId: String(group._id),
      userId,
      userName: req.user.name,
      avatarColor: req.user.avatarColor || '#FC8019',
      foodCategory,
      cuisine: Array.isArray(cuisine) ? cuisine : [cuisine].filter(Boolean),
      foodType,
      maximumBudget: Math.round(rawBudget),
      restrictions: Array.isArray(restrictions) ? restrictions : [],
      specialRequests: String(specialRequests || '').trim(),
      updatedAt: new Date(),
    };

    let saved = null;
    if (isMongoConnected()) {
      const existing = await GroupPreference.collection.findOne({
        groupId: String(group._id),
        userId,
      });
      if (existing) {
        await GroupPreference.collection.updateOne({ _id: existing._id }, { $set: payload });
        saved = await GroupPreference.collection.findOne({ _id: existing._id });
      } else {
        saved = { _id: generateId(), ...payload, createdAt: new Date() };
        await GroupPreference.collection.insertOne(saved);
      }
      const allPrefs = await GroupPreference.collection.find({ groupId: String(group._id) }).toArray();
      if (group.status === 'Waiting for members' || group.status === 'Collecting preferences') {
        const nextStatus =
          allPrefs.length >= Math.min(2, group.members?.length || 1)
            ? 'Recommendations ready'
            : 'Collecting preferences';
        await MealCircle.collection.updateOne({ _id: group._id }, { $set: { status: nextStatus } });
      }
    } else {
      const idx = memoryStore.preferences.findIndex(
        (p) => String(p.groupId) === String(group._id) && String(p.userId) === userId
      );
      if (idx >= 0) {
        memoryStore.preferences[idx] = { ...memoryStore.preferences[idx], ...payload };
        saved = memoryStore.preferences[idx];
      } else {
        saved = { _id: generateId(), ...payload, createdAt: new Date() };
        memoryStore.preferences.push(saved);
      }
      const allPrefs = memoryStore.preferences.filter((p) => String(p.groupId) === String(group._id));
      if (group.status === 'Waiting for members' || group.status === 'Collecting preferences') {
        group.status =
          allPrefs.length >= Math.min(2, group.members?.length || 1)
            ? 'Recommendations ready'
            : 'Collecting preferences';
      }
    }

    return res.json({
      success: true,
      message: 'Preferences saved for this Meal Circle!',
      preference: { ...saved, id: String(saved._id) },
    });
  } catch (err) {
    return next(err);
  }
};

export const getPreferences = async (req, res, next) => {
  try {
    const group = await findGroupById(req.params.id);
    if (!group) return res.status(404).json({ success: false, message: 'Meal Circle not found.' });
    if (!isGroupMember(group, req.user.id)) {
      return res.status(403).json({ success: false, message: 'Only Meal Circle members can view preferences.' });
    }
    const prefs = await findPrefsByGroup(req.params.id);
    return res.json({
      success: true,
      preferences: prefs.map((p) => ({ ...p, id: String(p._id) })),
    });
  } catch (err) {
    return next(err);
  }
};
