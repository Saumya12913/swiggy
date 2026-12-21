import { findGroupById, findPrefsByGroup, isGroupMember } from './groupController.js';
import { listRestaurants } from '../services/restaurantService.js';
import { generateGroupRecommendations } from '../services/foodRecommendationService.js';

export const computeRecommendations = async (req, res, next) => {
  try {
    const { groupId, members = [], preferences = [], budgetPerPerson = 250, foodPreference = 'Both' } = req.body;
    const { restaurants, dataSource, isDemoData } = await listRestaurants();

    let group = null;
    let groupPrefs = preferences;

    if (groupId) {
      group = await findGroupById(groupId);
      if (group && req.user && !isGroupMember(group, req.user.id)) {
        return res.status(403).json({ success: false, message: 'Join this Meal Circle to view its recommendations.' });
      }
      if (group && (!groupPrefs || groupPrefs.length === 0)) {
        groupPrefs = await findPrefsByGroup(groupId);
      }
    }

    if (!group) {
      group = {
        name: 'Quick Recommendation',
        budgetPerPerson: Number(budgetPerPerson) || 250,
        foodPreference,
        members:
          members.length > 0
            ? members
            : [{ userId: String(req.user?.id || 'guest'), name: req.user?.name || 'You' }],
      };
    }

    const result = generateGroupRecommendations({ group, preferences: groupPrefs, restaurants });
    return res.json({
      success: true,
      dataSource,
      isDemoData,
      groupName: group.name,
      ...result,
    });
  } catch (err) {
    return next(err);
  }
};

export const getGroupRecommendations = async (req, res, next) => {
  try {
    const group = await findGroupById(req.params.id);
    if (!group) return res.status(404).json({ success: false, message: 'Meal Circle not found.' });
    if (!isGroupMember(group, req.user.id)) {
      return res.status(403).json({ success: false, message: 'Join this Meal Circle to generate recommendations.' });
    }

    const preferences = await findPrefsByGroup(group._id);
    const { restaurants, dataSource, isDemoData } = await listRestaurants();
    const result = generateGroupRecommendations({ group, preferences, restaurants });

    return res.json({
      success: true,
      dataSource,
      isDemoData,
      groupId: String(group._id),
      groupName: group.name,
      ...result,
    });
  } catch (err) {
    return next(err);
  }
};
