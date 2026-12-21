# CampusBite – Smart Group Food Assistant

> **One group. Different preferences. One affordable food plan.**

CampusBite is a full-stack MERN hackathon MVP designed for college students in India to coordinate group food orders alongside the Swiggy Food ecosystem. It acts as a **group decision, preference-matching, and budget-splitting layer** on top of food discovery.

---

## Completed Features

- **Marketing Landing Page** — Modern warm orange & cream SaaS UI with hero feast photography, 3-step explanation, feature highlights, product preview strip, and CTA.
- **JWT + bcrypt Authentication** — Register, Login, Forgot Password UI (simulated), Logout, protected dashboard routes, and **1-click hackathon demo logins**.
- **3-Column Student Dashboard** — Left navigation sidebar with orange promo card, central hero/categories/popular dishes/active circles/recent orders, and a contextual right-hand **Budget & Live Group Order Panel**.
- **Smart Meal Circles** — Create circles with unique join codes (`CB-XXXXXX`), copy invite code, join with code (prevents duplicate membership), discover open campus circles, leave circles, and track status transitions.
- **Meal Circle Coordination Room** — Live-feeling participant avatar strip with submission/item badges, individual preference forms (Veg/Non-Veg/Both, cuisines, allergies, max budget, special requests), group status stepper, and inline smart recommendations.
- **Explore Food & Restaurant Details** — Live search, cuisine pills, Pure Veg toggle, interactive **Cost per person histogram slider**, sorting by rating/affordability/delivery time, **"X dishes under ₹Y"** badges, Veg/Non-Veg Indian food indicators, member-assignee picker, and sticky cart bar.
- **Transparent Rule-Based Smart Recommendations** — Weighted compatibility engine (`35% Dietary + 35% Budget Fit + 20% Cuisine Match + 10% Rating`) with strict Veg & allergy exclusion, per-member dish picks, cost estimates, explanations, and 1-click combo load into Group Cart.
- **Group Cart & Smart Budget Splitter** — Add/remove/update quantities, assign items to one or multiple members (or share equally), **Activate Payment Split** toggle, **Pay for Yourselves / Split Equally / Custom Split**, coupon support (`CIRCLE50`, `CAMPUS15`, `HOSTELFREE`), GST (5%), platform fee, shared delivery fee, and valid solo-vs-group delivery savings calculation.
- **My Orders, Profile & Settings** — Demo order history with individual shares & split breakdowns, editable student profile/default preferences, password update, live vs demo integration status inspector, and 1-click demo data reset.
- **Swiggy MCP Adapter (`server/services/swiggyMcpService.js`)** — Clean backend service abstraction with capability status reporting. Runs transparently in **DEMO DATA** mode when Swiggy MCP credentials are unavailable.

---

## Project Structure

```
campusbite/
  client/
    public/images/     (Local high-res generated food photography)
    src/
      components/
        common/        (FoodImage, VegNonVegIcon, UI primitives)
        dashboard/     (RightOrderPanel)
        group/         (BudgetHistogramSlider, StatusStepper, ParticipantAvatars, RecommendationCard)
      context/         (AuthContext, CircleContext, ToastContext)
      layouts/         (DashboardLayout, PublicLayout)
      pages/           (Landing, Login, Register, ForgotPassword, Dashboard, MealCircles, CreateCircle, JoinCircle, CircleRoom, ExploreFood, RestaurantDetails, Recommendations, GroupCart, MyOrders, Profile, Settings)
      services/        (api.js, index.js)
      utils/           (format.js)
      App.jsx
      index.css
      main.jsx
  server/
    config/            (db.js)
    controllers/       (auth, user, group, restaurant, recommendation, cart, budget, order, system)
    data/              (seedData.js)
    middleware/        (auth.js, errorHandler.js, validate.js)
    models/            (User, MealCircle, GroupPreference, Restaurant, GroupCart, Order)
    routes/            (REST API routes)
    services/          (swiggyMcpService, restaurantService, foodRecommendationService, budgetService, storeService)
    utils/             (generateJoinCode.js, seed.js)
    server.js
  .env.example
  .gitignore
  README.md
```

---

## Installation & Running Locally

### 1. Install Dependencies
```bash
cd campusbite/server && npm install
cd ../client && npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `campusbite/server/.env` and update values if needed:
- `PORT=5000`
- `CLIENT_URL=http://localhost:5173`
- `MONGODB_URI=mongodb://127.0.0.1:27017/campusbite`
- `JWT_SECRET=<your-strong-secret>`
- `JWT_EXPIRES_IN=7d`
- `SWIGGY_MCP_ENABLED=false` (set `true` with `SWIGGY_MCP_SERVER_URL` & `SWIGGY_MCP_API_KEY` when live access is available)
- `AI_PROVIDER_API_KEY=` (optional)

> **Note:** If local MongoDB (`mongod`) is unavailable, the server automatically starts in an **in-memory demo store** pre-seeded with realistic student accounts, Meal Circles, restaurants, menus, carts, and orders so the app runs smoothly out of the box.

### 3. Run Backend & Frontend
```bash
# Terminal 1 - Backend API (http://localhost:5000)
cd campusbite/server
npm start

# Terminal 2 - Frontend App (http://localhost:5173)
cd campusbite/client
npm run dev
```

To force-seed MongoDB manually when `mongod` is running:
```bash
cd campusbite/server
npm run seed
```

---

## Demo Login Credentials

Password for all demo student accounts: **`campus123`**

| Student | Email | Profile |
| --- | --- | --- |
| Aarav Sharma | `aarav@iitb.ac.in` | Admin · Both (Hostel 4) |
| Priya Nair | `priya@iitb.ac.in` | Pure Veg (Hostel 10) |
| Rohan Verma | `rohan@iitb.ac.in` | Non-Veg (Hostel 4) |
| Ananya Iyer | `ananya@iitb.ac.in` | Veg · Peanut Allergy |

Pre-seeded Meal Circle Join Codes:
- **`CB-EXAM26`** — Hostel 4 Exam Night Dinner (4 members, Recommendations ready, pre-filled cart)
- **`CB-CSLAB9`** — CS Lab Project Lunch (2 members, Collecting preferences)

Demo Coupon Codes:
- **`CIRCLE50`** — ₹50 off above ₹300
- **`CAMPUS15`** — 15% off up to ₹120 (min ₹250)
- **`HOSTELFREE`** — Free shared delivery above ₹350

---

## Live vs Simulated Status

| Capability | Status | Details |
| --- | --- | --- |
| Auth, Profiles, Circles, Preferences, Cart, Split Math | **Live (CampusBite)** | Full REST APIs backed by MongoDB (or auto-fallback in-memory store). |
| Swiggy MCP (`search_restaurants`, `get_restaurant_menu`, `place_food_order`, etc.) | **Demo Mode** | No authenticated Swiggy MCP tools/credentials were available in this environment. Uses clearly labeled `DEMO DATA – Not live Swiggy information`. |
| Recommendations Engine | **Live (Rule-Based)** | Transparent deterministic scoring algorithm (no fabricated AI claims). |
| Order Checkout | **Simulated Demo** | Clearly labeled `Confirmed (Demo)` — never claims a real Swiggy order was placed. |

---

## Recommended Hackathon Judge Walkthrough

1. Open `/` and click **Try 1-Click Demo Login** (or **Get Started**).
2. Sign in as **Aarav Sharma** (`aarav@iitb.ac.in`).
3. Explore the 3-column Dashboard with budget card, categories, popular dishes, and live right-side Group Order panel.
4. Click **Create Meal Circle** -> generate & copy your unique join code.
5. Open **Meal Circles** -> **Hostel 4 Exam Night Dinner (`CB-EXAM26`)** to see submitted preferences, avatar badges, and status stepper.
6. Click **Generate Recommendations** to inspect transparent compatibility scores and per-member dish combos.
7. Click **Load Combo into Group Cart** -> toggle **Equal / Pay for Yourselves / Custom Split** and apply coupon **`CIRCLE50`**.
8. Click **Review Consolidated Order** -> confirm the demo simulation order and inspect it in **My Orders**.
9. Visit **Settings** to inspect the Swiggy MCP capability map, database status, or reset demo data.
