import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Users,
  Sparkles,
  Star,
  Clock,
  ChevronRight,
  Wallet,
  ReceiptText,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCircle } from '../context/CircleContext';
import { useToast } from '../context/ToastContext';
import { restaurantService, orderService, cartService } from '../services';
import { formatINR, STATUS_COLORS } from '../utils/format';
import { FoodImage } from '../components/common/FoodImage';
import { VegNonVegIcon } from '../components/common/VegNonVegIcon';

const CATEGORIES = [
  { name: 'Biryani', img: '/images/dish-biryani.jpg' },
  { name: 'Pizza', img: '/images/dish-pizza.jpg' },
  { name: 'Burgers', img: '/images/dish-burger.jpg' },
  { name: 'North Indian', img: '/images/dish-thali.jpg' },
  { name: 'Chinese', img: '/images/dish-noodles.jpg' },
  { name: 'South Indian', img: '/images/dish-dosa.jpg' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { circles, discoverable, activeCircle, refreshActiveCart } = useCircle();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [restaurants, setRestaurants] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [rRes, oRes] = await Promise.all([restaurantService.list({ sort: 'rating' }), orderService.list()]);
        setRestaurants(rRes.restaurants || []);
        setOrders(oRes.orders || []);
      } catch {
        // handled silently on dashboard widgets
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const popularDishes = restaurants
    .flatMap((r) =>
      (r.menuItems || []).map((m) => ({
        ...m,
        restaurantId: r.id,
        restaurantName: r.name,
        deliveryFee: r.deliveryFee,
      }))
    )
    .filter((d) => d.isBestseller)
    .slice(0, 6);

  const handleQuickAdd = async (dish) => {
    if (!activeCircle) {
      showToast('Create or join a Meal Circle first to add items!', 'info');
      navigate('/circles/create');
      return;
    }
    setAddingId(dish.id);
    try {
      await cartService.addItem(activeCircle.id, {
        itemId: dish.id,
        restaurantId: dish.restaurantId,
        restaurantName: dish.restaurantName,
        name: dish.name,
        price: dish.price,
        quantity: 1,
        isVeg: dish.isVeg,
        image: dish.image,
        assignedTo: [user.id],
        assignedNames: [user.name],
        deliveryFee: dish.deliveryFee,
      });
      await refreshActiveCart(activeCircle.id);
      showToast(`Added ${dish.name} to ${activeCircle.name}`);
    } catch (err) {
      showToast(err.userMessage || 'Could not add dish', 'error');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Bold Orange Hero Banner (Image 1 inspiration) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-500 via-brand-500 to-orange-400 p-6 text-white shadow-brand sm:p-7">
        <div className="relative z-10 max-w-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold">
            <Sparkles className="h-3.5 w-3.5" />
            Smart Group Meal Planner
          </span>
          <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">
            Get Up To ₹50 Off With Coupon CIRCLE50
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-white/90 leading-relaxed">
            Bring friends into one Meal Circle, match everyone&apos;s budget & food choices, and split delivery charges automatically.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              onClick={() => navigate('/circles/create')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-brand-600 shadow-sm hover:bg-brand-50 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create Meal Circle
            </button>
            <button
              onClick={() => navigate('/circles/join')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/20 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/30 transition-colors"
            >
              <KeyRound className="h-4 w-4" />
              Join with Code
            </button>
          </div>
        </div>

        {/* Decorative Food Showcase on right */}
        <div className="pointer-events-none hidden md:block absolute -right-4 top-1/2 -translate-y-1/2">
          <div className="relative">
            <FoodImage
              src="/images/dish-pizza.jpg"
              alt="Featured dish"
              className="h-44 w-44 rounded-full border-4 border-white/90 shadow-2xl"
            />
            <span className="absolute -left-4 bottom-3 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-brand-600 shadow-lg">
              Split & Save!
            </span>
          </div>
        </div>
      </div>

      {/* Quick KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card p-4">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[11px] font-bold uppercase tracking-wide">Budget</span>
            <Wallet className="h-4 w-4 text-brand-500" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-ink">{formatINR(user?.defaultBudget || 250)}</p>
          <p className="text-[11px] text-muted">Per meal default</p>
        </div>
        <Link to="/circles" className="card-hover p-4">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[11px] font-bold uppercase tracking-wide">Active Circles</span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-ink">{circles.length}</p>
          <p className="text-[11px] text-muted">Click to coordinate</p>
        </Link>
        <Link to="/circles/join" className="card-hover p-4">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[11px] font-bold uppercase tracking-wide">Open Invites</span>
            <KeyRound className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-ink">{discoverable.length}</p>
          <p className="text-[11px] text-muted">Campus circles live</p>
        </Link>
        <Link to="/orders" className="card-hover p-4">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[11px] font-bold uppercase tracking-wide">Orders</span>
            <ReceiptText className="h-4 w-4 text-purple-600" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-ink">{orders.length}</p>
          <p className="text-[11px] text-muted">Demo history</p>
        </Link>
      </div>

      {/* Category Cards (Image 1 inspiration) */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-ink">Category</h2>
          <Link to="/explore" className="inline-flex items-center gap-0.5 text-xs font-bold text-brand-600 hover:underline">
            View all <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => navigate(`/explore?cuisine=${encodeURIComponent(cat.name)}`)}
              className="card-hover flex flex-col items-center p-3 text-center group"
            >
              <FoodImage
                src={cat.img}
                alt={cat.name}
                className="h-12 w-12 rounded-xl object-cover transition-transform group-hover:scale-105"
              />
              <span className="mt-2 text-[11px] font-bold text-ink truncate w-full">{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Popular Dishes Grid (Image 1 inspiration) */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-ink">Popular Dishes (Demo)</h2>
          <Link to="/explore" className="inline-flex items-center gap-0.5 text-xs font-bold text-brand-600 hover:underline">
            View all <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card h-56 animate-pulse bg-white" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {popularDishes.map((dish) => (
              <div key={`${dish.restaurantId}-${dish.id}`} className="card-hover p-3.5 flex flex-col">
                <div className="relative overflow-hidden rounded-2xl bg-cream">
                  <FoodImage src={dish.image} alt={dish.name} className="h-32 w-full" />
                  {dish.discountPercent > 0 && (
                    <span className="absolute left-2 top-2 rounded-lg bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                      {dish.discountPercent}% Off
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-center gap-1.5">
                  <VegNonVegIcon isVeg={dish.isVeg} size="sm" />
                  <h3 className="truncate text-sm font-bold text-ink">{dish.name}</h3>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-muted">{dish.restaurantName}</p>
                <div className="mt-auto pt-3 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-600">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {dish.rating}
                    </div>
                    <p className="text-sm font-extrabold text-ink">{formatINR(dish.price)}</p>
                  </div>
                  <button
                    onClick={() => handleQuickAdd(dish)}
                    disabled={addingId === dish.id}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-sm hover:bg-brand-600 active:scale-95 transition-all disabled:opacity-50"
                    title="Add to active Meal Circle cart"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Meal Circles & Recent Orders */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">Active Meal Circles</h2>
            <Link to="/circles" className="text-xs font-bold text-brand-600 hover:underline">Manage</Link>
          </div>
          {circles.length === 0 ? (
            <p className="text-sm text-muted py-4">No active circles yet. Create one to invite friends!</p>
          ) : (
            <div className="space-y-2.5">
              {circles.slice(0, 3).map((c) => (
                <Link
                  key={c.id}
                  to={`/circles/${c.id}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#F1EAE4] bg-cream/60 p-3 hover:border-brand-300 hover:bg-brand-50/40 transition-all"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{c.name}</p>
                    <p className="text-[11px] text-muted">
                      {c.members?.length || 0} members · {formatINR(c.budgetPerPerson)}/person · Code:{' '}
                      <strong className="text-brand-600">{c.joinCode}</strong>
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_COLORS[c.status] || 'bg-gray-100 text-gray-700'}`}>
                    {c.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">Recent Orders</h2>
            <Link to="/orders" className="text-xs font-bold text-brand-600 hover:underline">View all</Link>
          </div>
          {orders.length === 0 ? (
            <p className="text-sm text-muted py-4">No orders yet.</p>
          ) : (
            <div className="space-y-2.5">
              {orders.slice(0, 3).map((o) => (
                <Link
                  key={o.id}
                  to="/orders"
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#F1EAE4] bg-cream/60 p-3 hover:border-brand-300 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FoodImage src={o.items?.[0]?.image} alt={o.restaurantName} className="h-11 w-11 rounded-xl shrink-0" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{o.restaurantName}</p>
                      <p className="text-[11px] text-muted truncate">
                        {o.groupName} · {o.items?.length || 0} items
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-ink">{formatINR(o.userShare || o.amount)}</p>
                    <p className="text-[10px] font-semibold text-emerald-600">Your share</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recommended Restaurants strip */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-ink">Top Campus Restaurants (Demo)</h2>
          <Link to="/explore" className="inline-flex items-center gap-0.5 text-xs font-bold text-brand-600 hover:underline">
            Explore all <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.slice(0, 3).map((r) => (
            <Link key={r.id} to={`/restaurants/${r.id}`} className="card-hover p-4">
              <div className="flex items-center gap-3">
                <FoodImage src={r.image} alt={r.name} className="h-16 w-16 rounded-2xl shrink-0 border border-[#F1EAE4]" />
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-extrabold text-ink">{r.name}</h3>
                  <p className="truncate text-xs text-muted">{(r.cuisine || []).join(' · ')}</p>
                  <div className="mt-1 flex items-center gap-2 text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-0.5 text-amber-600">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {r.rating}
                    </span>
                    <span className="text-muted inline-flex items-center gap-0.5">
                      <Clock className="h-3 w-3" /> {r.deliveryTime}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#F1EAE4] pt-2.5 text-[11px]">
                <span className="font-semibold text-emerald-700">{r.campusTag}</span>
                <span className="font-bold text-ink">{formatINR(r.costForTwo)} for two</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
