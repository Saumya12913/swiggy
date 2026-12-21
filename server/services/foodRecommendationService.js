/**
 * Transparent Rule-Based Group Food Recommendation Engine
 * ------------------------------------------------------
 * Clearly labeled rule-based algorithm (never fakes external AI).
 * Evaluates every restaurant & its menu items against:
 *  1. Dietary compatibility (strict Veg / Non-Veg / Allergy exclusion)
 *  2. Individual & total group budget fit
 *  3. Cuisine preference overlap across participants
 *  4. Restaurant rating & delivery charge efficiency
 */

const RESTRICTION_KEYWORDS = {
  'peanut allergy': ['peanut', 'groundnut'],
  'no mushroom': ['mushroom'],
  'no onion-garlic preferred': [],
  'lactose intolerant': ['cheese', 'butter', 'cream', 'paneer', 'milk', 'ghee'],
  'gluten free': ['naan', 'roti', 'pizza', 'bread', 'noodles', 'burger', 'bhature', 'paratha'],
};

const isDishAllowedForMember = (dish, pref) => {
  if (!pref) return true;
  if (pref.foodType === 'Veg' && !dish.isVeg) return false;

  const restrictions = (pref.restrictions || []).map((r) => String(r).toLowerCase());
  const text = `${dish.name} ${dish.description || ''}`.toLowerCase();

  for (const r of restrictions) {
    const keywords = RESTRICTION_KEYWORDS[r] || [];
    if (keywords.some((kw) => text.includes(kw))) {
      return false;
    }
  }
  return true;
};

export const generateGroupRecommendations = ({ group, preferences = [], restaurants = [] }) => {
  const members = group?.members?.length ? group.members : [{ userId: 'solo', name: 'You' }];
  const memberCount = members.length;

  // Map preferences per member; fall back to group defaults when missing
  const memberPrefs = members.map((m) => {
    const existing = preferences.find((p) => String(p.userId) === String(m.userId));
    if (existing) return existing;
    return {
      userId: m.userId,
      userName: m.name,
      foodType: group?.foodPreference || 'Both',
      cuisine: [],
      maximumBudget: group?.budgetPerPerson || 250,
      restrictions: group?.dietaryRestrictions || [],
      specialRequests: '',
    };
  });

  const totalGroupBudget = memberPrefs.reduce((s, p) => s + Number(p.maximumBudget || 200), 0);
  const avgBudget = Math.round(totalGroupBudget / memberCount);
  const allPreferredCuisines = memberPrefs.flatMap((p) => p.cuisine || []).map((c) => c.toLowerCase());
  const uniquePreferredCuisines = [...new Set(allPreferredCuisines)];
  const anyStrictVeg = memberPrefs.some((p) => p.foodType === 'Veg');
  const anyNonVeg = memberPrefs.some((p) => p.foodType === 'Non-Veg');

  const scored = restaurants.map((restaurant) => {
    const menu = restaurant.menuItems || [];
    const restaurantCuisines = (restaurant.cuisine || []).map((c) => c.toLowerCase());

    // 1. Match each member to their best compatible dish
    const suggestedDishes = [];
    let matchedMembersCount = 0;
    let withinMemberBudgetCount = 0;
    const excludedCount = { veg: 0, allergy: 0 };

    memberPrefs.forEach((pref) => {
      const allowed = menu.filter((dish) => {
        if (pref.foodType === 'Veg' && !dish.isVeg) {
          excludedCount.veg += 1;
          return false;
        }
        const ok = isDishAllowedForMember(dish, pref);
        if (!ok) excludedCount.allergy += 1;
        return ok;
      });

      if (allowed.length === 0) return;
      matchedMembersCount += 1;

      // Sort candidate dishes for this member:
      // Prefer cuisine match, within member budget, preferred foodType, then rating
      const rankedDishes = [...allowed].sort((a, b) => {
        const aBudget = a.price <= pref.maximumBudget ? 1 : 0;
        const bBudget = b.price <= pref.maximumBudget ? 1 : 0;
        if (aBudget !== bBudget) return bBudget - aBudget;

        const prefCuisines = (pref.cuisine || []).map((c) => c.toLowerCase());
        const aCuisine = prefCuisines.includes((a.cuisine || '').toLowerCase()) ? 1 : 0;
        const bCuisine = prefCuisines.includes((b.cuisine || '').toLowerCase()) ? 1 : 0;
        if (aCuisine !== bCuisine) return bCuisine - aCuisine;

        if (pref.foodType === 'Non-Veg') {
          if (a.isVeg !== b.isVeg) return a.isVeg ? 1 : -1;
        }
        return (b.rating || 4) - (a.rating || 4);
      });

      const pick = rankedDishes[0];
      if (pick.price <= pref.maximumBudget) withinMemberBudgetCount += 1;

      suggestedDishes.push({
        memberId: pref.userId,
        memberName: pref.userName,
        itemId: pick.id,
        name: pick.name,
        price: pick.price,
        isVeg: pick.isVeg,
        cuisine: pick.cuisine,
        image: pick.image,
        withinMemberBudget: pick.price <= pref.maximumBudget,
        memberBudget: pref.maximumBudget,
        restaurantId: String(restaurant._id || restaurant.id),
        restaurantName: restaurant.name,
      });
    });

    const itemTotal = suggestedDishes.reduce((s, d) => s + d.price, 0);
    const deliveryFee = restaurant.deliveryFee ?? 35;
    const platformFee = 6;
    const estimatedTax = Math.round(itemTotal * 0.05);
    const estimatedTotal = itemTotal + deliveryFee + platformFee + estimatedTax;
    const costPerPerson = memberCount > 0 ? Math.round(estimatedTotal / memberCount) : estimatedTotal;

    // 2. Transparent sub-scores (0-100)
    const dietaryCoverageScore = Math.round((matchedMembersCount / memberCount) * 100);

    const cuisineOverlap =
      uniquePreferredCuisines.length === 0
        ? 75
        : Math.round(
            (uniquePreferredCuisines.filter((c) => restaurantCuisines.includes(c)).length /
              uniquePreferredCuisines.length) *
              100
          );

    let budgetFitScore = 0;
    if (matchedMembersCount === 0) {
      budgetFitScore = 0;
    } else if (estimatedTotal <= totalGroupBudget) {
      budgetFitScore = Math.min(100, 82 + Math.round(((totalGroupBudget - estimatedTotal) / Math.max(totalGroupBudget, 1)) * 18));
    } else {
      const overRatio = (estimatedTotal - totalGroupBudget) / Math.max(totalGroupBudget, 1);
      budgetFitScore = Math.max(15, Math.round(80 - overRatio * 100));
    }

    const memberBudgetBonus = Math.round((withinMemberBudgetCount / memberCount) * 100);
    const combinedBudgetFit = Math.round(budgetFitScore * 0.65 + memberBudgetBonus * 0.35);

    const ratingScore = Math.min(100, Math.round(((restaurant.rating || 4.0) / 5) * 100));

    // Weighted overall compatibility score
    const compatibilityScore = Math.round(
      dietaryCoverageScore * 0.35 +
        combinedBudgetFit * 0.35 +
        cuisineOverlap * 0.2 +
        ratingScore * 0.1
    );

    const preferenceMatch = Math.round(dietaryCoverageScore * 0.6 + cuisineOverlap * 0.4);

    // 3. Human-readable explanation
    const reasons = [];
    if (estimatedTotal <= totalGroupBudget) {
      reasons.push(`fits within the group budget of ₹${totalGroupBudget} (est. ₹${costPerPerson}/person)`);
    } else {
      reasons.push(`is slightly above the ₹${totalGroupBudget} budget by ₹${estimatedTotal - totalGroupBudget}`);
    }
    if (matchedMembersCount === memberCount) {
      reasons.push(
        anyStrictVeg && anyNonVeg
          ? 'serves compatible options for both Veg & Non-Veg members'
          : anyStrictVeg
            ? 'covers all strict Veg preferences safely'
            : 'has suitable dishes for every participant'
      );
    } else {
      reasons.push(`covers ${matchedMembersCount}/${memberCount} members' dietary constraints`);
    }
    const matchedCuisineNames = (restaurant.cuisine || []).filter((c) =>
      uniquePreferredCuisines.includes(c.toLowerCase())
    );
    if (matchedCuisineNames.length > 0) {
      reasons.push(`matches requested cuisines (${matchedCuisineNames.join(', ')})`);
    }
    if (memberCount > 1) {
      const savedDelivery = Math.max(0, deliveryFee * memberCount - deliveryFee);
      reasons.push(`saves ~₹${savedDelivery} in combined delivery fees vs solo orders`);
    }

    return {
      restaurantId: String(restaurant._id || restaurant.id),
      restaurantName: restaurant.name,
      cuisine: restaurant.cuisine,
      rating: restaurant.rating,
      deliveryTime: restaurant.deliveryTime,
      deliveryFee,
      image: restaurant.image,
      vegOnly: restaurant.vegOnly,
      isDemoData: restaurant.isDemoData !== false,
      source: restaurant.source || 'demo',
      suggestedDishes,
      itemTotal,
      estimatedTax,
      platformFee,
      estimatedTotal,
      costPerPerson,
      groupBudget: totalGroupBudget,
      avgMemberBudget: avgBudget,
      compatibilityScore,
      budgetFitScore: combinedBudgetFit,
      preferenceMatch,
      dietaryCoverageScore,
      matchedMembersCount,
      totalMembers: memberCount,
      reason: `Recommended because this option ${reasons.join(', ')}.`,
      algorithm: 'Transparent Rule-Based Group Matcher (No external AI required)',
      excludedDishesNote: (() => {
        const notes = [];
        if (excludedCount.veg > 0 || excludedCount.allergy > 0) {
          notes.push(`Filtered out ${excludedCount.veg} non-veg & ${excludedCount.allergy} allergy-conflicting dish match(es).`);
        }
        const hasOnionGarlicNote = memberPrefs.some((p) =>
          (p.restrictions || []).some((r) => String(r).toLowerCase().includes('onion-garlic'))
        );
        if (hasOnionGarlicNote) {
          notes.push('Onion-garlic preference noted as a kitchen instruction (verify with restaurant).');
        }
        return notes.length ? notes.join(' ') : 'No conflicts detected across submitted preferences.';
      })(),
    };
  });

  scored.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  const suitableMatches = scored.filter(
    (r) => r.matchedMembersCount === memberCount && r.estimatedTotal <= totalGroupBudget
  );
  const hasSuitableOption = suitableMatches.length > 0;
  let noMatchReason = '';
  if (!hasSuitableOption) {
    const anyFullDietMatch = scored.some((r) => r.matchedMembersCount === memberCount);
    if (!anyFullDietMatch) {
      noMatchReason =
        'No single restaurant in the demo catalog safely satisfies every member’s dietary and allergy rules. Consider splitting the order or adjusting restrictions.';
    } else {
      noMatchReason = `No restaurant combo fits within the total group budget of ₹${totalGroupBudget}. Showing the closest available options so you can adjust budgets or share dishes.`;
    }
  }

  return {
    engine: process.env.AI_PROVIDER_API_KEY ? 'hybrid-rule-based' : 'rule-based',
    engineLabel: 'Rule-Based Smart Matcher (Transparent Scoring)',
    hasSuitableOption,
    noMatchReason,
    groupSummary: {
      memberCount,
      totalGroupBudget,
      avgBudget,
      preferredCuisines: uniquePreferredCuisines,
      hasVegRequirement: anyStrictVeg,
      hasNonVegMember: anyNonVeg,
    },
    recommendations: scored,
  };
};
