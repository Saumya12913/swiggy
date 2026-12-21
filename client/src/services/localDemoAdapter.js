/**
 * Local Browser Demo Adapter for Static GitHub Pages Hosting
 * ----------------------------------------------------------
 * Activated ONLY when VITE_DEMO_STATIC === 'true' (GitHub Pages builds).
 * Mirrors the exact CampusBite Express REST API contract in localStorage so the
 * entire product works end-to-end on github.io with ZERO external backend server.
 * When running locally or with VITE_API_URL set, Axios uses the real Node/MongoDB API.
 */

const DB_KEY = 'campusbite_static_db_v1';

const DEMO_COUPONS = [
  { code: 'CIRCLE50', discountType: 'flat', value: 50, minOrder: 300, label: '₹50 off on group orders above ₹300' },
  { code: 'CAMPUS15', discountType: 'percent', value: 15, maxDiscount: 120, minOrder: 250, label: '15% off up to ₹120' },
  { code: 'HOSTELFREE', discountType: 'delivery', value: 100, minOrder: 350, label: 'Free shared delivery above ₹350' },
];

const INITIAL_USERS = [
  { id: 'u-aarav', name: 'Aarav Sharma', email: 'aarav@iitb.ac.in', password: 'campus123', college: 'IIT Bombay', hostel: 'Hostel 4, Room 214', phone: '+91 98201 11223', defaultBudget: 250, foodPreferences: { foodType: 'Both', cuisines: ['Biryani', 'North Indian', 'Burgers'], spiceLevel: 'Medium' }, dietaryRestrictions: [], avatarColor: '#FC8019', isDemoAccount: true },
  { id: 'u-priya', name: 'Priya Nair', email: 'priya@iitb.ac.in', password: 'campus123', college: 'IIT Bombay', hostel: 'Hostel 10, Room 108', phone: '+91 98201 44556', defaultBudget: 220, foodPreferences: { foodType: 'Veg', cuisines: ['South Indian', 'Pizza', 'North Indian'], spiceLevel: 'Mild' }, dietaryRestrictions: ['No Onion-Garlic Preferred'], avatarColor: '#16A34A', isDemoAccount: true },
  { id: 'u-rohan', name: 'Rohan Verma', email: 'rohan@iitb.ac.in', password: 'campus123', college: 'IIT Bombay', hostel: 'Hostel 4, Room 216', phone: '+91 98201 77889', defaultBudget: 300, foodPreferences: { foodType: 'Non-Veg', cuisines: ['Biryani', 'Chinese', 'Burgers'], spiceLevel: 'Spicy' }, dietaryRestrictions: [], avatarColor: '#2563EB', isDemoAccount: true },
  { id: 'u-ananya', name: 'Ananya Iyer', email: 'ananya@iitb.ac.in', password: 'campus123', college: 'IIT Bombay', hostel: 'Hostel 10, Room 312', phone: '+91 98201 99001', defaultBudget: 180, foodPreferences: { foodType: 'Veg', cuisines: ['Chinese', 'South Indian', 'Pizza'], spiceLevel: 'Medium' }, dietaryRestrictions: ['Peanut Allergy'], avatarColor: '#9333EA', isDemoAccount: true },
];

const INITIAL_RESTAURANTS = [
  {
    id: 'rest-biryani-hub', slug: 'hostel-biryani-co', name: 'Nawab Biryani Co. (Demo)',
    cuisine: ['Biryani', 'North Indian', 'Mughlai'], rating: 4.5, reviewCount: 1240,
    deliveryTime: '25-30 mins', deliveryFee: 39, minOrderValue: 199, costForTwo: 360,
    priceRange: '₹₹', vegOnly: false, hasNonVeg: true, distance: '1.1 km',
    campusTag: 'Most Ordered by Circles', offerText: '20% off on orders above ₹399',
    image: '/images/dish-biryani.jpg', source: 'demo', isDemoData: true,
    menuItems: [
      { id: 'm-nb-1', name: 'Hyderabadi Chicken Dum Biryani', description: 'Fragrant basmati rice slow-cooked with spiced chicken & saffron, served with mirchi salan and raita.', price: 189, category: 'Biryani', cuisine: 'Biryani', isVeg: false, isBestseller: true, serves: 1, rating: 4.7, image: '/images/dish-biryani.jpg', discountPercent: 15 },
      { id: 'm-nb-2', name: 'Paneer Tikka Subz Biryani', description: 'Smoky grilled paneer cubes layered with aromatic dum rice and crispy birista onions.', price: 169, category: 'Biryani', cuisine: 'Biryani', isVeg: true, isBestseller: true, serves: 1, rating: 4.5, image: '/images/dish-biryani.jpg', discountPercent: 10 },
      { id: 'm-nb-3', name: 'Classic Veg Dum Biryani', description: 'Farm vegetables, mint leaves & aromatic whole spices slow-cooked in a sealed handi.', price: 139, category: 'Biryani', cuisine: 'Biryani', isVeg: true, isBestseller: false, serves: 1, rating: 4.3, image: '/images/dish-biryani.jpg', discountPercent: 0 },
      { id: 'm-nb-4', name: 'Chicken Biryani Bucket (Serves 3)', description: 'Mega hostel pack with 3 generous portions of dum biryani, raita, salan & 3 gulab jamuns.', price: 489, category: 'Combos', cuisine: 'Biryani', isVeg: false, isBestseller: true, serves: 3, rating: 4.8, image: '/images/dish-biryani.jpg', discountPercent: 20 },
      { id: 'm-nb-5', name: 'Butter Paneer Masala + 2 Naan', description: 'Rich creamy tomato gravy with soft cottage cheese and two tandoori butter naans.', price: 179, category: 'North Indian', cuisine: 'North Indian', isVeg: true, isBestseller: false, serves: 1, rating: 4.4, image: '/images/dish-thali.jpg', discountPercent: 0 },
      { id: 'm-nb-6', name: 'Egg Dum Biryani', description: 'Two masala-roasted eggs nestled in aromatic long-grain basmati biryani.', price: 149, category: 'Biryani', cuisine: 'Biryani', isVeg: false, isBestseller: false, serves: 1, rating: 4.4, image: '/images/dish-biryani.jpg', discountPercent: 0 },
    ],
  },
  {
    id: 'rest-campus-slice', slug: 'oven-squad-pizza', name: 'Oven Squad Pizzeria (Demo)',
    cuisine: ['Pizza', 'Italian', 'Fast Food'], rating: 4.4, reviewCount: 890,
    deliveryTime: '20-25 mins', deliveryFee: 35, minOrderValue: 199, costForTwo: 380,
    priceRange: '₹₹', vegOnly: false, hasNonVeg: true, distance: '0.8 km',
    campusTag: 'Fastest Near Gate 2', offerText: 'Flat ₹50 off on 2+ pizzas',
    image: '/images/dish-pizza.jpg', source: 'demo', isDemoData: true,
    menuItems: [
      { id: 'm-os-1', name: 'Tandoori Paneer Tikka Pizza (Med)', description: 'Wood-fired crust topped with smoky paneer tikka, bell peppers, red paprika & mozzarella.', price: 229, category: 'Pizza', cuisine: 'Pizza', isVeg: true, isBestseller: true, serves: 2, rating: 4.6, image: '/images/dish-pizza.jpg', discountPercent: 20 },
      { id: 'm-os-2', name: 'Pepperoni Feast Pizza (Med)', description: 'Crispy golden crust loaded with spicy chicken pepperoni and melted mozzarella blend.', price: 259, category: 'Pizza', cuisine: 'Pizza', isVeg: false, isBestseller: true, serves: 2, rating: 4.5, image: '/images/dish-pizza.jpg', discountPercent: 15 },
      { id: 'm-os-3', name: 'Classic Margherita Personal', description: 'San Marzano style tomato sauce, fresh basil leaves & gooey mozzarella.', price: 129, category: 'Pizza', cuisine: 'Pizza', isVeg: true, isBestseller: false, serves: 1, rating: 4.2, image: '/images/dish-pizza.jpg', discountPercent: 0 },
      { id: 'm-os-4', name: 'Farmhouse Veggie Crunch (Med)', description: 'Sweet corn, olives, crunchy capsicum, jalapeños and herb seasoning.', price: 199, category: 'Pizza', cuisine: 'Pizza', isVeg: true, isBestseller: false, serves: 2, rating: 4.4, image: '/images/dish-pizza.jpg', discountPercent: 10 },
      { id: 'm-os-5', name: 'Cheesy Garlic Breadsticks (6 pcs)', description: 'Fresh-baked buttery garlic sticks stuffed with jalapeño and mozzarella dip.', price: 119, category: 'Sides', cuisine: 'Italian', isVeg: true, isBestseller: true, serves: 2, rating: 4.5, image: '/images/dish-pizza.jpg', discountPercent: 0 },
    ],
  },
  {
    id: 'rest-wok-express', slug: 'midnight-wok-club', name: 'Midnight Wok Club (Demo)',
    cuisine: ['Chinese', 'Asian', 'Fast Food'], rating: 4.3, reviewCount: 740,
    deliveryTime: '22-28 mins', deliveryFee: 30, minOrderValue: 149, costForTwo: 290,
    priceRange: '₹', vegOnly: false, hasNonVeg: true, distance: '1.4 km',
    campusTag: 'Pocket Friendly Late Night', offerText: '15% off on combos',
    image: '/images/dish-noodles.jpg', source: 'demo', isDemoData: true,
    menuItems: [
      { id: 'm-mw-1', name: 'Schezwan Veg Hakka Noodles', description: 'Wok-tossed noodles with crisp cabbage, carrots, capsicum & fiery in-house Schezwan sauce.', price: 139, category: 'Noodles', cuisine: 'Chinese', isVeg: true, isBestseller: true, serves: 1, rating: 4.5, image: '/images/dish-noodles.jpg', discountPercent: 15 },
      { id: 'm-mw-2', name: 'Chicken Burnt Garlic Fried Rice', description: 'Fragrant jasmine rice tossed with tender chicken strips, spring onion & toasted garlic.', price: 169, category: 'Rice', cuisine: 'Chinese', isVeg: false, isBestseller: true, serves: 1, rating: 4.4, image: '/images/dish-noodles.jpg', discountPercent: 10 },
      { id: 'm-mw-3', name: 'Veg Manchurian + Fried Rice Bowl', description: 'Crispy veg balls in tangy soy-garlic gravy paired with classic wok fried rice.', price: 149, category: 'Bowls', cuisine: 'Chinese', isVeg: true, isBestseller: true, serves: 1, rating: 4.5, image: '/images/dish-noodles.jpg', discountPercent: 0 },
      { id: 'm-mw-4', name: 'Chilli Paneer Dry (Shareable)', description: 'Golden paneer cubes tossed in soy chilli glaze with crunchy bell peppers.', price: 179, category: 'Starters', cuisine: 'Chinese', isVeg: true, isBestseller: false, serves: 2, rating: 4.3, image: '/images/dish-noodles.jpg', discountPercent: 0 },
      { id: 'm-mw-5', name: 'Chicken Hakka Noodles', description: 'Classic street-style stir-fried noodles with juicy shredded chicken and veggies.', price: 159, category: 'Noodles', cuisine: 'Chinese', isVeg: false, isBestseller: false, serves: 1, rating: 4.3, image: '/images/dish-noodles.jpg', discountPercent: 0 },
    ],
  },
  {
    id: 'rest-canteen-burger', slug: 'smash-byte-burgers', name: 'SmashByte Burgers (Demo)',
    cuisine: ['Burgers', 'Fast Food', 'Beverages'], rating: 4.4, reviewCount: 620,
    deliveryTime: '18-25 mins', deliveryFee: 29, minOrderValue: 149, costForTwo: 310,
    priceRange: '₹', vegOnly: false, hasNonVeg: true, distance: '0.6 km',
    campusTag: 'Under ₹160 Meals', offerText: 'Free fries on orders above ₹349',
    image: '/images/dish-burger.jpg', source: 'demo', isDemoData: true,
    menuItems: [
      { id: 'm-sb-1', name: 'Double Crispy Chicken Burger', description: 'Two golden spiced chicken patties, cheddar slice, crisp lettuce & smoky chipotle mayo.', price: 169, category: 'Burgers', cuisine: 'Burgers', isVeg: false, isBestseller: true, serves: 1, rating: 4.6, image: '/images/dish-burger.jpg', discountPercent: 20 },
      { id: 'm-sb-2', name: 'Crispy Aloo Tikki Cheese Burger', description: 'Crunchy masala potato patty layered with melted cheese, onions & tangy mint sauce.', price: 99, category: 'Burgers', cuisine: 'Burgers', isVeg: true, isBestseller: true, serves: 1, rating: 4.4, image: '/images/dish-burger.jpg', discountPercent: 10 },
      { id: 'm-sb-3', name: 'Smoky Paneer Crunch Burger', description: 'Thick batter-fried paneer fillet with pickled jalapeños and peri-peri slaw.', price: 149, category: 'Burgers', cuisine: 'Burgers', isVeg: true, isBestseller: false, serves: 1, rating: 4.5, image: '/images/dish-burger.jpg', discountPercent: 0 },
      { id: 'm-sb-4', name: 'Squad Box (4 Burgers + 2 Fries)', description: 'Mix of 2 Veg & 2 Chicken smash burgers with two sharing buckets of peri-peri fries.', price: 549, category: 'Combos', cuisine: 'Burgers', isVeg: false, isBestseller: true, serves: 4, rating: 4.7, image: '/images/dish-burger.jpg', discountPercent: 20 },
      { id: 'm-sb-5', name: 'Peri-Peri Loaded Fries', description: 'Crispy skin-on fries drizzled with spicy seasoning and liquid cheddar.', price: 109, category: 'Sides', cuisine: 'Fast Food', isVeg: true, isBestseller: false, serves: 2, rating: 4.3, image: '/images/dish-burger.jpg', discountPercent: 0 },
    ],
  },
  {
    id: 'rest-udupi-corner', slug: 'dosa-junction-south', name: 'Udupi Dosa Junction (Demo)',
    cuisine: ['South Indian', 'Breakfast', 'Pure Veg'], rating: 4.6, reviewCount: 1580,
    deliveryTime: '15-22 mins', deliveryFee: 25, minOrderValue: 99, costForTwo: 220,
    priceRange: '₹', vegOnly: true, hasNonVeg: false, distance: '0.5 km',
    campusTag: '100% Pure Veg • Best Value', offerText: '10% off for morning orders',
    image: '/images/dish-dosa.jpg', source: 'demo', isDemoData: true,
    menuItems: [
      { id: 'm-ud-1', name: 'Mysore Masala Dosa', description: 'Golden crisp crepe glazed with spicy red chutney & potato bhaji, with coconut chutney and sambar.', price: 119, category: 'Dosa', cuisine: 'South Indian', isVeg: true, isBestseller: true, serves: 1, rating: 4.7, image: '/images/dish-dosa.jpg', discountPercent: 0 },
      { id: 'm-ud-2', name: 'Cheese Butter Masala Dosa', description: 'Classic masala dosa loaded with melted cheese and roasted ghee butter.', price: 139, category: 'Dosa', cuisine: 'South Indian', isVeg: true, isBestseller: true, serves: 1, rating: 4.6, image: '/images/dish-dosa.jpg', discountPercent: 10 },
      { id: 'm-ud-3', name: 'Mini Idli & Medu Vada Combo', description: '4 pillowy steamed idlis & 2 crispy vadas served with hot sambar and trio chutneys.', price: 99, category: 'Breakfast', cuisine: 'South Indian', isVeg: true, isBestseller: false, serves: 1, rating: 4.5, image: '/images/dish-dosa.jpg', discountPercent: 0 },
      { id: 'm-ud-4', name: 'Ghee Roast Plain Dosa', description: 'Paper-thin crisp fermented dosa drizzled with aromatic desi ghee.', price: 89, category: 'Dosa', cuisine: 'South Indian', isVeg: true, isBestseller: false, serves: 1, rating: 4.4, image: '/images/dish-dosa.jpg', discountPercent: 0 },
      { id: 'm-ud-5', name: 'Paneer Uttapam Platter', description: 'Fluffy savoury pancake topped with spiced paneer, tomatoes, coriander and green chillies.', price: 129, category: 'Uttapam', cuisine: 'South Indian', isVeg: true, isBestseller: false, serves: 1, rating: 4.4, image: '/images/dish-dosa.jpg', discountPercent: 0 },
    ],
  },
  {
    id: 'rest-punjabi-dhaba', slug: 'hostel-thali-express', name: 'Punjabi Thali Express (Demo)',
    cuisine: ['North Indian', 'Thali', 'Pure Veg'], rating: 4.5, reviewCount: 1120,
    deliveryTime: '25-32 mins', deliveryFee: 30, minOrderValue: 179, costForTwo: 300,
    priceRange: '₹₹', vegOnly: true, hasNonVeg: false, distance: '1.3 km',
    campusTag: 'Homestyle Comfort Meals', offerText: '₹40 off on 2+ Thalis',
    image: '/images/dish-thali.jpg', source: 'demo', isDemoData: true,
    menuItems: [
      { id: 'm-pt-1', name: 'Deluxe Paneer Butter Masala Thali', description: 'Paneer butter masala, dal makhani, jeera rice, 2 butter naan, salad & gulab jamun.', price: 179, category: 'Thali', cuisine: 'North Indian', isVeg: true, isBestseller: true, serves: 1, rating: 4.7, image: '/images/dish-thali.jpg', discountPercent: 15 },
      { id: 'm-pt-2', name: 'Student Budget Dal Tadka Combo', description: 'Homestyle yellow dal tadka, steamed rice, 3 tawa rotis & pickle.', price: 119, category: 'Combos', cuisine: 'North Indian', isVeg: true, isBestseller: true, serves: 1, rating: 4.4, image: '/images/dish-thali.jpg', discountPercent: 0 },
      { id: 'm-pt-3', name: 'Chole Bhature (2 Fluffy Bhature)', description: 'Pindi-style spiced chickpeas served with pickled carrots and green chilli.', price: 129, category: 'North Indian', cuisine: 'North Indian', isVeg: true, isBestseller: false, serves: 1, rating: 4.5, image: '/images/dish-thali.jpg', discountPercent: 0 },
      { id: 'm-pt-4', name: 'Rajma Chawal Comfort Bowl', description: 'Slow-simmered Kashmiri rajma over fragrant basmati rice with roasted papad.', price: 109, category: 'Bowls', cuisine: 'North Indian', isVeg: true, isBestseller: false, serves: 1, rating: 4.5, image: '/images/dish-thali.jpg', discountPercent: 0 },
      { id: 'm-pt-5', name: 'Kadhai Paneer + 2 Garlic Naan', description: 'Bell peppers & cottage cheese in freshly pounded kadhai masala with crisp naans.', price: 169, category: 'North Indian', cuisine: 'North Indian', isVeg: true, isBestseller: false, serves: 1, rating: 4.6, image: '/images/dish-thali.jpg', discountPercent: 10 },
    ],
  },
];

const buildInitialDb = () => ({
  users: JSON.parse(JSON.stringify(INITIAL_USERS)),
  restaurants: JSON.parse(JSON.stringify(INITIAL_RESTAURANTS)),
  circles: [
    {
      id: 'circle-hostel4-dinner', name: 'Hostel 4 Exam Night Dinner', college: 'IIT Bombay',
      hostelAddress: 'Hostel 4, Main Lounge', createdBy: 'u-aarav', joinCode: 'CB-EXAM26', maxParticipants: 6,
      members: [
        { userId: 'u-aarav', name: 'Aarav Sharma', email: 'aarav@iitb.ac.in', avatarColor: '#FC8019', role: 'admin' },
        { userId: 'u-priya', name: 'Priya Nair', email: 'priya@iitb.ac.in', avatarColor: '#16A34A', role: 'member' },
        { userId: 'u-rohan', name: 'Rohan Verma', email: 'rohan@iitb.ac.in', avatarColor: '#2563EB', role: 'member' },
        { userId: 'u-ananya', name: 'Ananya Iyer', email: 'ananya@iitb.ac.in', avatarColor: '#9333EA', role: 'member' },
      ],
      budgetPerPerson: 220, mealType: 'Dinner', foodPreference: 'Both',
      dietaryRestrictions: ['Peanut Allergy'], deliveryType: 'Delivery',
      selectedRestaurantId: 'rest-biryani-hub', status: 'Recommendations ready',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'circle-lab-lunch', name: 'CS Lab Project Lunch', college: 'IIT Bombay',
      hostelAddress: 'KR Building, Floor 2', createdBy: 'u-priya', joinCode: 'CB-CSLAB9', maxParticipants: 5,
      members: [
        { userId: 'u-priya', name: 'Priya Nair', email: 'priya@iitb.ac.in', avatarColor: '#16A34A', role: 'admin' },
        { userId: 'u-aarav', name: 'Aarav Sharma', email: 'aarav@iitb.ac.in', avatarColor: '#FC8019', role: 'member' },
      ],
      budgetPerPerson: 160, mealType: 'Lunch', foodPreference: 'Veg',
      dietaryRestrictions: [], deliveryType: 'Delivery',
      selectedRestaurantId: 'rest-udupi-corner', status: 'Collecting preferences',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
  preferences: [
    { id: 'pref-1', groupId: 'circle-hostel4-dinner', userId: 'u-aarav', userName: 'Aarav Sharma', avatarColor: '#FC8019', foodCategory: 'Main Course', cuisine: ['Biryani', 'North Indian'], foodType: 'Both', maximumBudget: 250, restrictions: [], specialRequests: 'Extra raita if possible!' },
    { id: 'pref-2', groupId: 'circle-hostel4-dinner', userId: 'u-priya', userName: 'Priya Nair', avatarColor: '#16A34A', foodCategory: 'Main Course', cuisine: ['North Indian', 'South Indian'], foodType: 'Veg', maximumBudget: 200, restrictions: ['No Mushroom'], specialRequests: 'Mild spice level please' },
    { id: 'pref-3', groupId: 'circle-hostel4-dinner', userId: 'u-rohan', userName: 'Rohan Verma', avatarColor: '#2563EB', foodCategory: 'Main Course', cuisine: ['Biryani', 'Chinese'], foodType: 'Non-Veg', maximumBudget: 280, restrictions: [], specialRequests: 'Something filling & spicy' },
    { id: 'pref-4', groupId: 'circle-hostel4-dinner', userId: 'u-ananya', userName: 'Ananya Iyer', avatarColor: '#9333EA', foodCategory: 'Main Course', cuisine: ['Pizza', 'Biryani'], foodType: 'Veg', maximumBudget: 180, restrictions: ['Peanut Allergy'], specialRequests: 'Keep under ₹180 total' },
    { id: 'pref-5', groupId: 'circle-lab-lunch', userId: 'u-priya', userName: 'Priya Nair', avatarColor: '#16A34A', foodCategory: 'Breakfast', cuisine: ['South Indian'], foodType: 'Veg', maximumBudget: 150, restrictions: [], specialRequests: 'Quick delivery before 1:30 PM' },
  ],
  carts: [
    {
      id: 'cart-hostel4', groupId: 'circle-hostel4-dinner', restaurantId: 'rest-biryani-hub',
      restaurantName: 'Nawab Biryani Co. (Demo)',
      items: [
        { cartItemId: 'ci-seed-1', itemId: 'm-nb-1', restaurantId: 'rest-biryani-hub', restaurantName: 'Nawab Biryani Co. (Demo)', name: 'Hyderabadi Chicken Dum Biryani', price: 189, quantity: 2, isVeg: false, image: '/images/dish-biryani.jpg', assignedTo: ['u-aarav', 'u-rohan'], assignedNames: ['Aarav Sharma', 'Rohan Verma'] },
        { cartItemId: 'ci-seed-2', itemId: 'm-nb-2', restaurantId: 'rest-biryani-hub', restaurantName: 'Nawab Biryani Co. (Demo)', name: 'Paneer Tikka Subz Biryani', price: 169, quantity: 1, isVeg: true, image: '/images/dish-biryani.jpg', assignedTo: ['u-priya'], assignedNames: ['Priya Nair'] },
        { cartItemId: 'ci-seed-3', itemId: 'm-nb-3', restaurantId: 'rest-biryani-hub', restaurantName: 'Nawab Biryani Co. (Demo)', name: 'Classic Veg Dum Biryani', price: 139, quantity: 1, isVeg: true, image: '/images/dish-biryani.jpg', assignedTo: ['u-ananya'], assignedNames: ['Ananya Iyer'] },
      ],
      splitMode: 'item-based', customShares: {}, couponCode: 'CIRCLE50',
      charges: { deliveryFee: 39, platformFee: 6, taxRate: 0.05 }, discount: 50, total: 715,
    },
  ],
  orders: [
    {
      id: 'ord-demo-1001', orderCode: 'CB-ORD-1042', userId: 'u-aarav', groupId: 'circle-hostel4-dinner',
      groupName: 'Friday Hostel Pizza Night', restaurantName: 'Oven Squad Pizzeria (Demo)', restaurantId: 'rest-campus-slice',
      items: [
        { name: 'Tandoori Paneer Tikka Pizza (Med)', price: 229, quantity: 1, isVeg: true, image: '/images/dish-pizza.jpg' },
        { name: 'Pepperoni Feast Pizza (Med)', price: 259, quantity: 1, isVeg: false, image: '/images/dish-pizza.jpg' },
        { name: 'Cheesy Garlic Breadsticks (6 pcs)', price: 119, quantity: 1, isVeg: true, image: '/images/dish-pizza.jpg' },
      ],
      splitMode: 'equal',
      memberBreakdown: [
        { userId: 'u-aarav', name: 'Aarav Sharma', totalShare: 157 },
        { userId: 'u-priya', name: 'Priya Nair', totalShare: 157 },
        { userId: 'u-rohan', name: 'Rohan Verma', totalShare: 157 },
        { userId: 'u-ananya', name: 'Ananya Iyer', totalShare: 157 },
      ],
      charges: { itemTotal: 607, deliveryFee: 35, platformFee: 6, tax: 30, discount: 50 },
      amount: 628, userShare: 157, deliveryAddress: 'Hostel 4, Main Lounge, IIT Bombay',
      status: 'Delivered (Demo)', source: 'demo-simulation', isLiveOrder: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
    {
      id: 'ord-demo-1002', orderCode: 'CB-ORD-1089', userId: 'u-aarav', groupId: 'circle-lab-lunch',
      groupName: 'Morning Dosa Run', restaurantName: 'Udupi Dosa Junction (Demo)', restaurantId: 'rest-udupi-corner',
      items: [
        { name: 'Mysore Masala Dosa', price: 119, quantity: 2, isVeg: true, image: '/images/dish-dosa.jpg' },
        { name: 'Mini Idli & Medu Vada Combo', price: 99, quantity: 1, isVeg: true, image: '/images/dish-dosa.jpg' },
      ],
      splitMode: 'item-based',
      memberBreakdown: [
        { userId: 'u-aarav', name: 'Aarav Sharma', totalShare: 135 },
        { userId: 'u-priya', name: 'Priya Nair', totalShare: 135 },
        { userId: 'u-ananya', name: 'Ananya Iyer', totalShare: 115 },
      ],
      charges: { itemTotal: 337, deliveryFee: 25, platformFee: 6, tax: 17, discount: 0 },
      amount: 385, userShare: 135, deliveryAddress: 'KR Building, Floor 2, IIT Bombay',
      status: 'Out for Delivery (Demo)', source: 'demo-simulation', isLiveOrder: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    },
  ],
});

const loadDb = () => {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  const db = buildInitialDb();
  saveDb(db);
  return db;
};

const saveDb = (db) => {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch { /* ignore */ }
};

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const makeCode = (prefix = 'CB') => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i += 1) out += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${out}`;
};
const safeUser = (u) => {
  if (!u) return null;
  const copy = { ...u };
  delete copy.password;
  return copy;
};
const isMember = (g, userId) => Boolean(g && (g.members || []).some((m) => String(m.userId) === String(userId)));

const reconcileShares = (entries, totalPayable) => {
  let diff = totalPayable - entries.reduce((s, e) => s + e.totalShare, 0);
  if (diff === 0) return;
  const sorted = [...entries].sort((a, b) => b.totalShare - a.totalShare);
  for (let i = 0; i < sorted.length && diff !== 0; i += 1) {
    if (diff > 0) {
      sorted[i].totalShare += diff;
      sorted[i].sharedCharges += diff;
      diff = 0;
    } else {
      const sub = Math.min(sorted[i].totalShare, -diff);
      sorted[i].totalShare -= sub;
      sorted[i].sharedCharges -= sub;
      diff += sub;
    }
  }
};

const calcBudget = ({ items = [], members = [], deliveryFee = 39, platformFee = 6, taxRate = 0.05, couponCode = '', splitMode = 'item-based', customShares = {} }) => {
  const norm = members.length
    ? members.map((m) => ({ userId: String(m.userId || m.id), name: m.name, avatarColor: m.avatarColor || '#FC8019', budget: Number(m.budget || m.maximumBudget || 0) }))
    : [{ userId: 'solo', name: 'You', avatarColor: '#FC8019', budget: 0 }];
  const validItems = items.filter((i) => Number(i.price) >= 0 && Number(i.quantity ?? 1) > 0);
  const itemTotal = Math.round(validItems.reduce((s, i) => s + Number(i.price) * Number(i.quantity || 1), 0));
  const safeDelivery = validItems.length ? Math.max(0, Number(deliveryFee || 0)) : 0;
  const safePlatform = validItems.length ? Math.max(0, Number(platformFee || 0)) : 0;
  const tax = validItems.length ? Math.round(itemTotal * Math.max(0, Math.min(0.5, Number(taxRate || 0)))) : 0;
  const code = String(couponCode || '').trim().toUpperCase();
  const cp = DEMO_COUPONS.find((c) => c.code === code) || null;
  let discount = 0;
  let couponMessage = '';
  let appliedCoupon = null;
  if (code) {
    if (!cp) couponMessage = `Invalid coupon code "${code}".`;
    else if (itemTotal < cp.minOrder) couponMessage = `Add ₹${cp.minOrder - itemTotal} more to use ${cp.code}.`;
    else {
      appliedCoupon = cp;
      discount = cp.discountType === 'flat' ? Math.min(cp.value, itemTotal) : cp.discountType === 'percent' ? Math.min(Math.round((itemTotal * cp.value) / 100), cp.maxDiscount || 999) : safeDelivery;
      couponMessage = `${cp.code} applied!`;
    }
  }
  const totalPayable = Math.max(0, Math.round(itemTotal + safeDelivery + safePlatform + tax - discount));
  const fixedFees = safeDelivery + safePlatform + tax;
  const sharedChargesTotal = fixedFees - discount;
  const count = norm.length;
  const map = {};
  norm.forEach((m) => {
    map[m.userId] = { userId: m.userId, name: m.name, avatarColor: m.avatarColor, itemSubtotal: 0, sharedCharges: 0, totalShare: 0, budget: m.budget, withinBudget: true };
  });

  if (splitMode === 'equal') {
    const bI = Math.floor(itemTotal / count);
    const bC = Math.floor(sharedChargesTotal / count);
    norm.forEach((m, idx) => {
      const si = idx === 0 ? bI + (itemTotal - bI * count) : bI;
      const sc = idx === 0 ? bC + (sharedChargesTotal - bC * count) : bC;
      map[m.userId].itemSubtotal = Math.max(0, si);
      map[m.userId].sharedCharges = sc;
      map[m.userId].totalShare = Math.max(0, si + sc);
    });
    reconcileShares(Object.values(map), totalPayable);
  } else if (splitMode === 'custom') {
    let customTotal = 0;
    norm.forEach((m) => {
      const val = Math.max(0, Math.round(Number(customShares[m.userId] ?? 0) || 0));
      map[m.userId].totalShare = val;
      map[m.userId].itemSubtotal = val;
      customTotal += val;
    });
    const memberBreakdown = norm.map((m) => ({ ...map[m.userId], withinBudget: map[m.userId].budget > 0 ? map[m.userId].totalShare <= map[m.userId].budget : true }));
    const deliverySaved = count > 1 && validItems.length ? Math.max(0, safeDelivery * count - safeDelivery) : 0;
    return {
      splitMode, itemTotal, deliveryFee: safeDelivery, platformFee: safePlatform, tax, discount, appliedCoupon, couponMessage,
      totalPayable, customTotal, customDifference: totalPayable - customTotal, perPersonAverage: Math.round(totalPayable / count),
      soloDeliveryComparison: count > 1 ? { soloDeliveryTotal: safeDelivery * count, groupDeliveryFee: safeDelivery, deliverySaved, discountSaved: discount } : null,
      estimatedSavings: deliverySaved + (count > 1 && validItems.length ? discount : 0),
      memberBreakdown, availableCoupons: DEMO_COUPONS,
    };
  } else {
    validItems.forEach((item) => {
      const lineTotal = Number(item.price) * Number(item.quantity || 1);
      const validAssignees = (item.assignedTo || []).filter((id) => map[String(id)]);
      const targets = validAssignees.length ? validAssignees.map(String) : norm.map((m) => m.userId);
      const share = lineTotal / targets.length;
      targets.forEach((t) => { map[t].itemSubtotal += share; });
    });
    const feePer = fixedFees / count;
    norm.forEach((m) => {
      const e = map[m.userId];
      const dShare = itemTotal > 0 ? (e.itemSubtotal / itemTotal) * discount : 0;
      e.itemSubtotal = Math.round(e.itemSubtotal);
      e.sharedCharges = Math.round(feePer - dShare);
      e.totalShare = Math.max(0, e.itemSubtotal + e.sharedCharges);
    });
    reconcileShares(Object.values(map), totalPayable);
  }

  const memberBreakdown = norm.map((m) => ({ ...map[m.userId], withinBudget: map[m.userId].budget > 0 ? map[m.userId].totalShare <= map[m.userId].budget : true }));
  const deliverySaved = count > 1 && validItems.length ? Math.max(0, safeDelivery * count - safeDelivery) : 0;
  return {
    splitMode, itemTotal, deliveryFee: safeDelivery, platformFee: safePlatform, tax, discount, appliedCoupon, couponMessage,
    totalPayable, customDifference: 0, perPersonAverage: Math.round(totalPayable / count),
    soloDeliveryComparison: count > 1 ? { soloDeliveryTotal: safeDelivery * count, groupDeliveryFee: safeDelivery, deliverySaved, discountSaved: discount } : null,
    estimatedSavings: deliverySaved + (count > 1 && validItems.length ? discount : 0),
    memberBreakdown, availableCoupons: DEMO_COUPONS,
  };
};

const RESTRICTION_KW = {
  'peanut allergy': ['peanut', 'groundnut'],
  'no mushroom': ['mushroom'],
  'lactose intolerant': ['cheese', 'butter', 'cream', 'paneer', 'milk', 'ghee'],
  'gluten free': ['naan', 'roti', 'pizza', 'bread', 'noodles', 'burger', 'bhature', 'paratha'],
};

const computeRecs = (group, prefs, restaurants) => {
  const members = group.members?.length ? group.members : [{ userId: 'solo', name: 'You' }];
  const memberCount = members.length;
  const memberPrefs = members.map((m) => prefs.find((p) => String(p.userId) === String(m.userId)) || { userId: m.userId, userName: m.name, foodType: group.foodPreference || 'Both', cuisine: [], maximumBudget: group.budgetPerPerson || 250, restrictions: group.dietaryRestrictions || [] });
  const totalGroupBudget = memberPrefs.reduce((s, p) => s + Number(p.maximumBudget || 200), 0);
  const avgBudget = Math.round(totalGroupBudget / memberCount);
  const uniqCuisines = [...new Set(memberPrefs.flatMap((p) => p.cuisine || []).map((c) => c.toLowerCase()))];
  const anyVeg = memberPrefs.some((p) => p.foodType === 'Veg');
  const anyNonVeg = memberPrefs.some((p) => p.foodType === 'Non-Veg');

  const scored = restaurants.map((r) => {
    const rCuisines = (r.cuisine || []).map((c) => c.toLowerCase());
    const suggestedDishes = [];
    let matchedMembersCount = 0;
    let withinMemberBudgetCount = 0;
    let vegEx = 0;
    let allergyEx = 0;

    memberPrefs.forEach((p) => {
      const allowed = (r.menuItems || []).filter((d) => {
        if (p.foodType === 'Veg' && !d.isVeg) { vegEx += 1; return false; }
        const text = `${d.name} ${d.description || ''}`.toLowerCase();
        for (const res of (p.restrictions || [])) {
          const kws = RESTRICTION_KW[String(res).toLowerCase()] || [];
          if (kws.some((k) => text.includes(k))) { allergyEx += 1; return false; }
        }
        return true;
      });
      if (!allowed.length) return;
      matchedMembersCount += 1;
      const pC = (p.cuisine || []).map((c) => c.toLowerCase());
      const ranked = [...allowed].sort((a, b) => {
        const ab = a.price <= p.maximumBudget ? 1 : 0;
        const bb = b.price <= p.maximumBudget ? 1 : 0;
        if (ab !== bb) return bb - ab;
        const ac = pC.includes((a.cuisine || '').toLowerCase()) ? 1 : 0;
        const bc = pC.includes((b.cuisine || '').toLowerCase()) ? 1 : 0;
        if (ac !== bc) return bc - ac;
        if (p.foodType === 'Non-Veg' && a.isVeg !== b.isVeg) return a.isVeg ? 1 : -1;
        return (b.rating || 4) - (a.rating || 4);
      });
      const pick = ranked[0];
      if (pick.price <= p.maximumBudget) withinMemberBudgetCount += 1;
      suggestedDishes.push({ memberId: p.userId, memberName: p.userName, itemId: pick.id, name: pick.name, price: pick.price, isVeg: pick.isVeg, cuisine: pick.cuisine, image: pick.image, withinMemberBudget: pick.price <= p.maximumBudget, memberBudget: p.maximumBudget, restaurantId: r.id, restaurantName: r.name });
    });

    const itemTotal = suggestedDishes.reduce((s, d) => s + d.price, 0);
    const deliveryFee = r.deliveryFee ?? 35;
    const platformFee = 6;
    const estimatedTax = Math.round(itemTotal * 0.05);
    const estimatedTotal = itemTotal + deliveryFee + platformFee + estimatedTax;
    const costPerPerson = Math.round(estimatedTotal / memberCount);
    const dietaryCoverageScore = Math.round((matchedMembersCount / memberCount) * 100);
    const cuisineOverlap = uniqCuisines.length ? Math.round((uniqCuisines.filter((c) => rCuisines.includes(c)).length / uniqCuisines.length) * 100) : 75;
    let bScore = matchedMembersCount === 0 ? 0 : estimatedTotal <= totalGroupBudget ? Math.min(100, 82 + Math.round(((totalGroupBudget - estimatedTotal) / Math.max(totalGroupBudget, 1)) * 18)) : Math.max(15, Math.round(80 - ((estimatedTotal - totalGroupBudget) / Math.max(totalGroupBudget, 1)) * 100));
    const budgetFitScore = Math.round(bScore * 0.65 + Math.round((withinMemberBudgetCount / memberCount) * 100) * 0.35);
    const compatibilityScore = Math.round(dietaryCoverageScore * 0.35 + budgetFitScore * 0.35 + cuisineOverlap * 0.2 + Math.round((r.rating / 5) * 100) * 0.1);
    const preferenceMatch = Math.round(dietaryCoverageScore * 0.6 + cuisineOverlap * 0.4);
    const hasOg = memberPrefs.some((p) => (p.restrictions || []).some((x) => String(x).toLowerCase().includes('onion-garlic')));
    const notes = [];
    if (vegEx || allergyEx) notes.push(`Filtered out ${vegEx} non-veg & ${allergyEx} allergy-conflicting match(es).`);
    if (hasOg) notes.push('Onion-garlic preference noted as a kitchen instruction.');
    return {
      restaurantId: r.id, restaurantName: r.name, cuisine: r.cuisine, rating: r.rating, deliveryTime: r.deliveryTime,
      deliveryFee, image: r.image, vegOnly: r.vegOnly, isDemoData: true, source: 'demo', suggestedDishes,
      itemTotal, estimatedTax, platformFee, estimatedTotal, costPerPerson, groupBudget: totalGroupBudget, avgMemberBudget: avgBudget,
      compatibilityScore, budgetFitScore, preferenceMatch, dietaryCoverageScore, matchedMembersCount, totalMembers: memberCount,
      reason: `Recommended because this option ${estimatedTotal <= totalGroupBudget ? `fits within ₹${totalGroupBudget} (est. ₹${costPerPerson}/person)` : `is ₹${estimatedTotal - totalGroupBudget} above ₹${totalGroupBudget}`}, covers ${matchedMembersCount}/${memberCount} members' diets${memberCount > 1 ? `, and saves ~₹${Math.max(0, deliveryFee * memberCount - deliveryFee)} in delivery fees` : ''}.`,
      excludedDishesNote: notes.length ? notes.join(' ') : 'No conflicts detected across submitted preferences.',
    };
  }).sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  const hasSuitableOption = scored.some((r) => r.matchedMembersCount === memberCount && r.estimatedTotal <= totalGroupBudget);
  return {
    engine: 'rule-based', engineLabel: 'Rule-Based Smart Matcher (Browser Demo)', hasSuitableOption,
    noMatchReason: hasSuitableOption ? '' : `No single demo restaurant combo satisfies both everyone's diets and the ₹${totalGroupBudget} group budget.`,
    groupSummary: { memberCount, totalGroupBudget, avgBudget, preferredCuisines: uniqCuisines, hasVegRequirement: anyVeg, hasNonVegMember: anyNonVeg },
    recommendations: scored,
  };
};

const getCartWithBreakdown = (db, gid) => {
  let cart = db.carts.find((c) => String(c.groupId) === String(gid));
  if (!cart) {
    cart = { id: uid(), groupId: String(gid), restaurantId: null, restaurantName: '', items: [], splitMode: 'item-based', customShares: {}, couponCode: '', charges: { deliveryFee: 39, platformFee: 6, taxRate: 0.05 }, discount: 0, total: 0 };
    db.carts.push(cart);
  }
  const group = db.circles.find((g) => String(g.id) === String(gid));
  const prefs = db.preferences.filter((p) => String(p.groupId) === String(gid));
  const members = (group?.members || []).map((m) => ({ ...m, budget: prefs.find((p) => p.userId === m.userId)?.maximumBudget || group?.budgetPerPerson || 0 }));
  const breakdown = calcBudget({ items: cart.items, members, deliveryFee: cart.charges?.deliveryFee ?? 39, platformFee: cart.charges?.platformFee ?? 6, taxRate: cart.charges?.taxRate ?? 0.05, couponCode: cart.couponCode, splitMode: cart.splitMode, customShares: cart.customShares });
  cart.discount = breakdown.discount;
  cart.total = breakdown.totalPayable;
  return { cart, group, breakdown };
};

const makeResponse = (config, status, data) => {
  if (status >= 400) {
    const err = new Error(data?.message || `Request failed with status ${status}`);
    err.response = { status, data, config, headers: {} };
    err.config = config;
    err.isAxiosError = true;
    return Promise.reject(err);
  }
  return Promise.resolve({ data, status, statusText: 'OK', headers: {}, config });
};

export const localDemoAdapter = async (config) => {
  const db = loadDb();
  const method = (config.method || 'get').toUpperCase();
  const rawUrl = (config.url || '').split('?')[0];
  const path = rawUrl.startsWith('/api') ? rawUrl.slice(4) : rawUrl;
  const query = config.params || {};
  let body = {};
  if (config.data) {
    body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
  }
  const authHeader = config.headers?.Authorization || config.headers?.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const currentUser = token.startsWith('demo-jwt-') ? db.users.find((u) => u.id === token.slice(9)) : null;

  // SYSTEM
  if (method === 'GET' && path === '/system/status') {
    return makeResponse(config, 200, {
      success: true,
      app: 'CampusBite – Smart Group Food Assistant',
      database: { connected: false, mode: 'github-pages-localstorage' },
      swiggyMcp: {
        connected: false,
        mode: 'demo-mode',
        label: 'DEMO DATA – Not live Swiggy information',
        reason: 'Hosted statically on GitHub Pages (github.io) using in-browser localStorage demo mode.',
        capabilities: [
          { name: 'search_restaurants', category: 'Discovery', description: 'Discover nearby restaurants', status: 'simulated-demo' },
          { name: 'get_restaurant_menu', category: 'Discovery', description: 'Fetch full menu & prices', status: 'simulated-demo' },
          { name: 'update_food_cart', category: 'Cart', description: 'Sync consolidated items to cart', status: 'simulated-demo' },
          { name: 'place_food_order', category: 'Ordering', description: 'Submit live order (requires user auth)', status: 'simulated-demo' },
        ],
      },
      aiEngine: { mode: 'rule-based', label: 'Transparent Rule-Based Group Matcher' },
    });
  }

  if (method === 'POST' && path === '/system/reset-demo') {
    if (!currentUser) return makeResponse(config, 401, { success: false, message: 'Authentication required.' });
    const fresh = buildInitialDb();
    saveDb(fresh);
    return makeResponse(config, 200, { success: true, message: 'Demo data reset successfully.' });
  }

  // AUTH
  if (method === 'GET' && path === '/auth/demo-accounts') {
    return makeResponse(config, 200, { success: true, accounts: db.users.filter((u) => u.isDemoAccount).map(safeUser) });
  }
  if (method === 'POST' && path === '/auth/login') {
    const email = String(body.email || '').trim().toLowerCase();
    const user = db.users.find((u) => u.email === email);
    if (!user || user.password !== body.password) {
      return makeResponse(config, 401, { success: false, message: 'Invalid email or password.' });
    }
    return makeResponse(config, 200, { success: true, token: `demo-jwt-${user.id}`, user: safeUser(user) });
  }
  if (method === 'POST' && path === '/auth/register') {
    const email = String(body.email || '').trim().toLowerCase();
    if (!body.name || body.name.trim().length < 2) return makeResponse(config, 400, { success: false, message: 'Full name must be at least 2 characters.' });
    if (!body.password || body.password.length < 6) return makeResponse(config, 400, { success: false, message: 'Password must be at least 6 characters.' });
    if (db.users.some((u) => u.email === email)) return makeResponse(config, 409, { success: false, message: 'An account with this email already exists.' });
    const colors = ['#FC8019', '#16A34A', '#2563EB', '#9333EA', '#E11D48'];
    const newUser = {
      id: `u-${uid()}`, name: body.name.trim(), email, password: body.password,
      college: body.college?.trim() || 'Campus University', hostel: body.hostel?.trim() || 'Main Hostel',
      phone: '', defaultBudget: 250, foodPreferences: { foodType: 'Both', cuisines: ['North Indian', 'Biryani'], spiceLevel: 'Medium' },
      dietaryRestrictions: [], avatarColor: colors[Math.floor(Math.random() * colors.length)], isDemoAccount: false,
    };
    db.users.push(newUser);
    saveDb(db);
    return makeResponse(config, 201, { success: true, token: `demo-jwt-${newUser.id}`, user: safeUser(newUser) });
  }
  if (method === 'GET' && path === '/auth/me') {
    if (!currentUser) return makeResponse(config, 401, { success: false, message: 'Session expired. Please log in again.' });
    return makeResponse(config, 200, { success: true, user: safeUser(currentUser) });
  }

  // USERS
  if (method === 'PUT' && path === '/users/profile') {
    if (!currentUser) return makeResponse(config, 401, { success: false, message: 'Authentication required.' });
    if (body.newPassword) {
      if (body.currentPassword !== currentUser.password) return makeResponse(config, 400, { success: false, message: 'Current password is incorrect.' });
      currentUser.password = body.newPassword;
    }
    ['name', 'college', 'hostel', 'phone', 'defaultBudget', 'foodPreferences', 'dietaryRestrictions'].forEach((k) => {
      if (body[k] !== undefined) currentUser[k] = body[k];
    });
    saveDb(db);
    return makeResponse(config, 200, { success: true, message: 'Profile updated.', user: safeUser(currentUser) });
  }

  // RESTAURANTS (public)
  if (method === 'GET' && path === '/restaurants') {
    let list = db.restaurants.map((r) => ({ ...r }));
    if (query.search) {
      const q = String(query.search).toLowerCase();
      list = list.filter((r) => r.name.toLowerCase().includes(q) || r.cuisine.some((c) => c.toLowerCase().includes(q)) || r.menuItems.some((m) => m.name.toLowerCase().includes(q)));
    }
    if (query.cuisine && query.cuisine !== 'All') {
      const c = String(query.cuisine).toLowerCase();
      list = list.filter((r) => r.cuisine.some((rc) => rc.toLowerCase().includes(c)));
    }
    if (query.vegOnly === true || query.vegOnly === 'true') list = list.filter((r) => r.vegOnly);
    const maxP = Number(query.maxPrice || 0);
    list = list.map((r) => ({ ...r, dishesWithinBudget: maxP > 0 ? r.menuItems.filter((m) => m.price <= maxP).length : r.menuItems.length, minDishPrice: Math.min(...r.menuItems.map((m) => m.price)) }));
    if (query.sort === 'affordability') list.sort((a, b) => a.costForTwo - b.costForTwo);
    else if (query.sort === 'delivery') list.sort((a, b) => parseInt(a.deliveryTime, 10) - parseInt(b.deliveryTime, 10));
    else list.sort((a, b) => b.rating - a.rating);
    return makeResponse(config, 200, { success: true, dataSource: 'demo', isDemoData: true, restaurants: list });
  }
  const restMatch = path.match(/^\/restaurants\/([^/]+)(\/menu)?$/);
  if (method === 'GET' && restMatch) {
    const r = db.restaurants.find((x) => x.id === restMatch[1] || x.slug === restMatch[1]);
    if (!r) return makeResponse(config, 404, { success: false, message: 'Restaurant not found.' });
    return makeResponse(config, 200, { success: true, dataSource: 'demo', isDemoData: true, restaurant: r, menuItems: r.menuItems });
  }

  // BUDGET CALC (public)
  if (method === 'POST' && path === '/budget/calculate') {
    return makeResponse(config, 200, { success: true, ...calcBudget(body) });
  }

  // PUBLIC RECOMMENDATIONS
  if (method === 'POST' && path === '/recommendations') {
    const g = body.groupId ? db.circles.find((x) => x.id === body.groupId) : { name: 'Quick Match', budgetPerPerson: Number(body.budgetPerPerson) || 220, foodPreference: body.foodPreference || 'Both', members: body.members?.length ? body.members : [{ userId: currentUser?.id || 'guest', name: currentUser?.name || 'You' }] };
    const prefs = body.groupId ? db.preferences.filter((p) => p.groupId === body.groupId) : body.preferences || [];
    return makeResponse(config, 200, { success: true, dataSource: 'demo', isDemoData: true, ...computeRecs(g, prefs, db.restaurants) });
  }

  // PROTECTED ROUTES
  if (!currentUser) return makeResponse(config, 401, { success: false, message: 'Authentication required. Please log in.' });

  // GROUPS
  if (method === 'GET' && path === '/groups') {
    const mine = db.circles.filter((g) => isMember(g, currentUser.id));
    const discoverableGroups = db.circles.filter((g) => !isMember(g, currentUser.id) && g.status !== 'Order placed').slice(0, 4).map((g) => ({ id: g.id, name: g.name, joinCode: g.joinCode, college: g.college, mealType: g.mealType, budgetPerPerson: g.budgetPerPerson, memberCount: g.members.length, maxParticipants: g.maxParticipants }));
    return makeResponse(config, 200, { success: true, groups: mine, discoverableGroups });
  }
  if (method === 'POST' && path === '/groups') {
    const budget = Number(body.budgetPerPerson ?? 250);
    const maxP = Number(body.maxParticipants ?? 6);
    if (!body.name || body.name.trim().length < 2) return makeResponse(config, 400, { success: false, message: 'Meal Circle name is required.' });
    if (budget < 50 || budget > 5000) return makeResponse(config, 400, { success: false, message: 'Budget must be between ₹50 and ₹5,000.' });
    if (maxP < 2 || maxP > 30) return makeResponse(config, 400, { success: false, message: 'Participants must be between 2 and 30.' });
    const grp = {
      id: `grp-${uid()}`, name: body.name.trim(), college: body.college || currentUser.college,
      hostelAddress: body.hostelAddress || currentUser.hostel, createdBy: currentUser.id,
      joinCode: makeCode('CB'), maxParticipants: Math.floor(maxP),
      members: [{ userId: currentUser.id, name: currentUser.name, email: currentUser.email, avatarColor: currentUser.avatarColor, role: 'admin' }],
      budgetPerPerson: Math.round(budget), mealType: body.mealType || 'Dinner',
      foodPreference: body.foodPreference || 'Both', dietaryRestrictions: body.dietaryRestrictions || [],
      deliveryType: body.deliveryType || 'Delivery', selectedRestaurantId: null,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), status: 'Waiting for members',
    };
    db.circles.unshift(grp);
    saveDb(db);
    return makeResponse(config, 201, { success: true, group: grp });
  }
  if (method === 'POST' && path === '/groups/join') {
    const code = String(body.joinCode || '').trim().toUpperCase();
    const grp = db.circles.find((g) => g.joinCode === code);
    if (!grp) return makeResponse(config, 404, { success: false, message: `No Meal Circle found with code "${code}".` });
    if (grp.expiresAt && new Date(grp.expiresAt).getTime() < Date.now()) return makeResponse(config, 410, { success: false, message: `Invitation code "${code}" has expired.` });
    if (isMember(grp, currentUser.id)) return makeResponse(config, 409, { success: false, alreadyMember: true, message: 'You are already a member of this Meal Circle.', group: grp });
    if (grp.members.length >= grp.maxParticipants) return makeResponse(config, 400, { success: false, message: 'This Meal Circle has reached its participant limit.' });
    grp.members.push({ userId: currentUser.id, name: currentUser.name, email: currentUser.email, avatarColor: currentUser.avatarColor, role: 'member' });
    if (grp.status === 'Waiting for members' && grp.members.length >= 2) grp.status = 'Collecting preferences';
    saveDb(db);
    return makeResponse(config, 200, { success: true, message: `Joined "${grp.name}" successfully!`, group: grp });
  }

  const grpMatch = path.match(/^\/groups\/([^/]+)(?:\/(.*))?$/);
  if (grpMatch) {
    const gid = grpMatch[1];
    const sub = grpMatch[2] || '';
    const grp = db.circles.find((g) => g.id === gid);
    if (!grp) return makeResponse(config, 404, { success: false, message: 'Meal Circle not found.' });
    if (!isMember(grp, currentUser.id)) return makeResponse(config, 403, { success: false, message: 'Join this Meal Circle to access it.' });

    if (method === 'GET' && sub === '') {
      return makeResponse(config, 200, { success: true, group: grp, preferences: db.preferences.filter((p) => p.groupId === gid) });
    }
    if (method === 'POST' && sub === 'leave') {
      grp.members = grp.members.filter((m) => m.userId !== currentUser.id);
      db.preferences = db.preferences.filter((p) => !(p.groupId === gid && p.userId === currentUser.id));
      saveDb(db);
      return makeResponse(config, 200, { success: true, message: 'Left Meal Circle.' });
    }
    if (method === 'PUT' && sub === 'status') {
      if (body.status) grp.status = body.status;
      if (body.selectedRestaurantId !== undefined) grp.selectedRestaurantId = body.selectedRestaurantId;
      saveDb(db);
      return makeResponse(config, 200, { success: true, group: grp });
    }
    if (method === 'POST' && sub === 'preferences') {
      const idx = db.preferences.findIndex((p) => p.groupId === gid && p.userId === currentUser.id);
      const entry = { id: idx >= 0 ? db.preferences[idx].id : `pref-${uid()}`, groupId: gid, userId: currentUser.id, userName: currentUser.name, avatarColor: currentUser.avatarColor, foodCategory: body.foodCategory || 'Main Course', cuisine: body.cuisine || ['North Indian'], foodType: body.foodType || 'Veg', maximumBudget: Math.max(50, Number(body.maximumBudget || grp.budgetPerPerson)), restrictions: body.restrictions || [], specialRequests: body.specialRequests || '' };
      if (idx >= 0) db.preferences[idx] = entry; else db.preferences.push(entry);
      const count = db.preferences.filter((p) => p.groupId === gid).length;
      if (grp.status === 'Waiting for members' || grp.status === 'Collecting preferences') grp.status = count >= Math.min(2, grp.members.length) ? 'Recommendations ready' : 'Collecting preferences';
      saveDb(db);
      return makeResponse(config, 200, { success: true, message: 'Preferences saved!', preference: entry });
    }
    if (method === 'GET' && sub === 'recommendations') {
      const prefs = db.preferences.filter((p) => p.groupId === gid);
      return makeResponse(config, 200, { success: true, dataSource: 'demo', isDemoData: true, groupId: gid, groupName: grp.name, ...computeRecs(grp, prefs, db.restaurants) });
    }
    if (method === 'GET' && sub === 'cart') {
      const payload = getCartWithBreakdown(db, gid);
      saveDb(db);
      return makeResponse(config, 200, { success: true, ...payload });
    }
    if (method === 'POST' && sub === 'cart/items') {
      const { cart } = getCartWithBreakdown(db, gid);
      if (!body.replaceAll && body.restaurantId && cart.items.length && cart.restaurantId && cart.restaurantId !== body.restaurantId) {
        return makeResponse(config, 409, { success: false, conflict: 'restaurant_mismatch', currentRestaurantName: cart.restaurantName, message: `Your group cart has items from "${cart.restaurantName}". Replace cart to order from "${body.restaurantName}"?` });
      }
      if (body.replaceAll) { cart.items = []; cart.couponCode = ''; }
      const assign = [...(body.assignedTo || [])].map(String).sort();
      const idx = cart.items.findIndex((i) => i.itemId === body.itemId && JSON.stringify([...(i.assignedTo || [])].map(String).sort()) === JSON.stringify(assign));
      if (idx >= 0) cart.items[idx].quantity += Math.max(1, Number(body.quantity || 1));
      else cart.items.push({ cartItemId: `ci-${uid()}`, itemId: body.itemId || uid(), restaurantId: body.restaurantId || '', restaurantName: body.restaurantName || '', name: body.name, price: Math.max(1, Number(body.price)), quantity: Math.max(1, Number(body.quantity || 1)), isVeg: Boolean(body.isVeg), image: body.image || '/images/dish-thali.jpg', assignedTo: assign, assignedNames: body.assignedNames || [] });
      if (body.restaurantId) cart.restaurantId = body.restaurantId;
      if (body.restaurantName) cart.restaurantName = body.restaurantName;
      if (body.deliveryFee !== undefined) cart.charges.deliveryFee = Math.max(0, Number(body.deliveryFee));
      const payload = getCartWithBreakdown(db, gid);
      saveDb(db);
      return makeResponse(config, 201, { success: true, message: `${body.name} added!`, ...payload });
    }
    if (method === 'POST' && sub === 'cart/bulk') {
      const { cart } = getCartWithBreakdown(db, gid);
      cart.restaurantId = body.restaurantId || cart.restaurantId;
      cart.restaurantName = body.restaurantName || cart.restaurantName;
      cart.charges.deliveryFee = Math.max(0, Number(body.deliveryFee ?? 39));
      cart.couponCode = '';
      cart.customShares = {};
      cart.items = (body.items || []).map((i) => ({ cartItemId: `ci-${uid()}`, itemId: i.itemId || uid(), restaurantId: i.restaurantId || body.restaurantId || '', restaurantName: i.restaurantName || body.restaurantName || '', name: i.name, price: Math.max(1, Number(i.price)), quantity: Math.max(1, Number(i.quantity || 1)), isVeg: Boolean(i.isVeg), image: i.image || '/images/dish-thali.jpg', assignedTo: i.assignedTo || [], assignedNames: i.assignedNames || [] }));
      const payload = getCartWithBreakdown(db, gid);
      saveDb(db);
      return makeResponse(config, 200, { success: true, message: 'Recommended dishes loaded!', ...payload });
    }
    if (method === 'PUT' && sub === 'cart/settings') {
      const { cart } = getCartWithBreakdown(db, gid);
      if (body.splitMode) cart.splitMode = body.splitMode;
      if (body.customShares) cart.customShares = body.customShares;
      if (body.couponCode !== undefined) cart.couponCode = String(body.couponCode).trim().toUpperCase();
      const payload = getCartWithBreakdown(db, gid);
      saveDb(db);
      return makeResponse(config, 200, { success: true, ...payload });
    }
    const itemMatch = sub.match(/^cart\/items\/([^/]+)$/);
    if (itemMatch) {
      const key = itemMatch[1];
      const { cart } = getCartWithBreakdown(db, gid);
      let idx = cart.items.findIndex((i) => i.cartItemId === key);
      if (idx === -1) idx = cart.items.findIndex((i) => i.itemId === key);
      if (method === 'PUT') {
        if (idx === -1) return makeResponse(config, 404, { success: false, message: 'Cart item not found.' });
        if (body.quantity !== undefined) {
          if (Number(body.quantity) <= 0) cart.items.splice(idx, 1);
          else cart.items[idx].quantity = Math.floor(Number(body.quantity));
        }
        if (cart.items[idx]) {
          if (body.assignedTo !== undefined) cart.items[idx].assignedTo = body.assignedTo.map(String);
          if (body.assignedNames !== undefined) cart.items[idx].assignedNames = body.assignedNames;
        }
      } else if (method === 'DELETE' && idx >= 0) {
        cart.items.splice(idx, 1);
      }
      if (!cart.items.length) { cart.restaurantId = null; cart.restaurantName = ''; }
      const payload = getCartWithBreakdown(db, gid);
      saveDb(db);
      return makeResponse(config, 200, { success: true, ...payload });
    }
  }

  // ORDERS
  if (method === 'GET' && path === '/orders') {
    const mine = db.orders.filter((o) => o.userId === currentUser.id || (o.memberBreakdown || []).some((m) => m.userId === currentUser.id));
    return makeResponse(config, 200, { success: true, orders: mine });
  }
  if (method === 'POST' && path === '/orders') {
    const gid = body.groupId;
    const grp = gid ? db.circles.find((g) => g.id === gid) : null;
    if (gid && !grp) return makeResponse(config, 404, { success: false, message: 'Meal Circle not found.' });
    if (grp && !isMember(grp, currentUser.id)) return makeResponse(config, 403, { success: false, message: 'Not a member of this circle.' });
    const { cart, breakdown } = gid ? getCartWithBreakdown(db, gid) : { cart: null, breakdown: null };
    if (!cart?.items?.length) return makeResponse(config, 400, { success: false, message: 'Add at least one item before confirming the order.' });
    if (breakdown.splitMode === 'custom' && breakdown.customDifference !== 0) return makeResponse(config, 400, { success: false, message: `Custom split contributions must equal total payable (₹${breakdown.totalPayable}).` });
    const myShare = breakdown.memberBreakdown.find((m) => m.userId === currentUser.id);
    const order = {
      id: `ord-${uid()}`, orderCode: makeCode('CB-ORD'), userId: currentUser.id, groupId: grp.id, groupName: grp.name,
      restaurantName: cart.restaurantName || 'Campus Partner (Demo)', restaurantId: cart.restaurantId || '',
      items: cart.items.map((i) => ({ name: i.name, price: i.price, quantity: i.quantity, isVeg: i.isVeg, image: i.image, assignedNames: i.assignedNames })),
      splitMode: breakdown.splitMode, memberBreakdown: breakdown.memberBreakdown,
      charges: { itemTotal: breakdown.itemTotal, deliveryFee: breakdown.deliveryFee, platformFee: breakdown.platformFee, tax: breakdown.tax, discount: breakdown.discount },
      amount: breakdown.totalPayable, userShare: myShare?.totalShare ?? breakdown.perPersonAverage,
      deliveryAddress: body.deliveryAddress || grp.hostelAddress, status: 'Confirmed (Demo)',
      source: 'demo-simulation', isLiveOrder: false, createdAt: new Date().toISOString(),
    };
    db.orders.unshift(order);
    grp.status = 'Order placed';
    cart.items = []; cart.restaurantId = null; cart.restaurantName = ''; cart.couponCode = ''; cart.splitMode = 'item-based'; cart.customShares = {}; cart.discount = 0; cart.total = 0;
    saveDb(db);
    return makeResponse(config, 201, { success: true, message: 'Demo order confirmed! (Simulation only — no real Swiggy order placed.)', isLiveOrder: false, order });
  }

  return makeResponse(config, 404, { success: false, message: `Demo endpoint not found: ${method} ${path}` });
};
