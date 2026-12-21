import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Star, Clock, MapPin, Plus, Minus, ShoppingBag, Leaf, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCircle } from '../context/CircleContext';
import { useToast } from '../context/ToastContext';
import { restaurantService, cartService } from '../services';
import { formatINR } from '../utils/format';
import { FoodImage } from '../components/common/FoodImage';
import { VegNonVegIcon } from '../components/common/VegNonVegIcon';
import { DemoBanner } from '../components/common/UI';

export default function RestaurantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { activeCircle, activeCart, refreshActiveCart } = useCircle();
  const { showToast } = useToast();

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [vegFilter, setVegFilter] = useState(false);
  const [selectedAssignee, setSelectedAssignee] = useState('');
  const [busyItem, setBusyItem] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await restaurantService.get(id);
        setRestaurant(res.restaurant);
      } catch (err) {
        showToast(err.userMessage || 'Restaurant not found', 'error');
        navigate('/explore');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  useEffect(() => {
    if (user?.id && !selectedAssignee) {
      setSelectedAssignee(String(user.id));
    }
  }, [user?.id, selectedAssignee]);

  const getQtyInCart = (itemId) =>
    (activeCart?.items || [])
      .filter((i) => i.itemId === itemId)
      .reduce((s, i) => s + i.quantity, 0);

  const handleAdd = async (dish) => {
    if (!isAuthenticated) {
      showToast('Please login to add dishes to a Meal Circle cart.', 'info');
      navigate('/login');
      return;
    }
    if (!activeCircle) {
      showToast('Create or join a Meal Circle first!', 'info');
      navigate('/circles/create');
      return;
    }

    const member = (activeCircle.members || []).find((m) => String(m.userId) === String(selectedAssignee));
    const itemPayload = {
      itemId: dish.id,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      name: dish.name,
      price: dish.price,
      quantity: 1,
      isVeg: dish.isVeg,
      image: dish.image,
      assignedTo: selectedAssignee === 'shared' ? [] : [member ? member.userId : user.id],
      assignedNames: selectedAssignee === 'shared' ? [] : [member ? member.name : user.name],
      deliveryFee: restaurant.deliveryFee,
    };
    setBusyItem(dish.id);
    try {
      await cartService.addItem(activeCircle.id, itemPayload);
      await refreshActiveCart(activeCircle.id);
      showToast(`Added ${dish.name} ${member ? `for ${member.name.split(' ')[0]}` : '(shared)'}`);
    } catch (err) {
      if (err?.response?.data?.conflict === 'restaurant_mismatch') {
        const ok = window.confirm(
          `${err.response.data.message}\n\nClick OK to replace the existing cart items.`
        );
        if (ok) {
          try {
            await cartService.addItem(activeCircle.id, { ...itemPayload, replaceAll: true });
            await refreshActiveCart(activeCircle.id);
            showToast(`Cart replaced — added ${dish.name} from ${restaurant.name}`);
          } catch (retryErr) {
            showToast(retryErr.userMessage || 'Could not replace cart', 'error');
          }
        }
      } else {
        showToast(err.userMessage || 'Could not add item', 'error');
      }
    } finally {
      setBusyItem(null);
    }
  };

  const handleDecrement = async (dish) => {
    if (!activeCircle) return;
    const current = (activeCart?.items || []).find((i) => i.itemId === dish.id);
    if (!current) return;
    const lineKey = current.cartItemId || current.itemId;
    setBusyItem(dish.id);
    try {
      await cartService.updateItem(activeCircle.id, lineKey, { quantity: current.quantity - 1 });
      await refreshActiveCart(activeCircle.id);
    } catch (err) {
      showToast(err.userMessage || 'Could not update quantity', 'error');
    } finally {
      setBusyItem(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-brand-500" /> Loading menu...
      </div>
    );
  }
  if (!restaurant) return null;

  const menuItems = (restaurant.menuItems || []).filter((m) => (!vegFilter ? true : m.isVeg));
  const cartTotalCount = (activeCart?.items || []).reduce((s, i) => s + i.quantity, 0);
  const cartItemTotal = (activeCart?.items || []).reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div className="space-y-5 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => navigate('/explore')} className="btn-ghost -ml-2 text-ink">
          <ArrowLeft className="h-4 w-4" /> Back to Explore
        </button>
        <DemoBanner compact />
      </div>

      {/* Restaurant Header Card */}
      <div className="card overflow-hidden">
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          <FoodImage
            src={restaurant.image}
            alt={restaurant.name}
            className="h-28 w-28 shrink-0 rounded-2xl border border-[#F1EAE4]"
          />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-ink">{restaurant.name}</h1>
              {restaurant.vegOnly && (
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  Pure Veg
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-muted">{(restaurant.cuisine || []).join(' · ')}</p>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#5C5955]">
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-700">
                <Star className="h-3.5 w-3.5 fill-emerald-600 text-emerald-600" />
                {restaurant.rating} ({restaurant.reviewCount})
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-muted" /> {restaurant.deliveryTime}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-muted" /> {restaurant.distance}
              </span>
              <span>Delivery {formatINR(restaurant.deliveryFee)}</span>
            </div>
          </div>
        </div>

        {/* Swiggy-inspired Budget Status Bar (Image 3 inspiration!) */}
        {activeCircle && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1EAE4] bg-emerald-50/70 px-6 py-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-[#3D4B41]">Circle Budget / Person:</span>
              <span className="font-extrabold text-emerald-700">
                {formatINR(activeCircle.budgetPerPerson)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#3D4B41]">Assign added dish to:</span>
              <select
                value={selectedAssignee}
                onChange={(e) => setSelectedAssignee(e.target.value)}
                className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 font-bold text-ink outline-none"
              >
                {(activeCircle.members || []).map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.name}
                  </option>
                ))}
                <option value="shared">Share equally (all)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Menu Controls */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-ink">
          Recommended Menu ({menuItems.length})
        </h2>
        <button
          onClick={() => setVegFilter((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
            vegFilter
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-[#E7DDD4] bg-white text-ink hover:border-emerald-400'
          }`}
        >
          <Leaf className="h-3.5 w-3.5" />
          Veg Only
        </button>
      </div>

      {/* Menu Items List (Image 3 clean layout) */}
      <div className="grid gap-4 md:grid-cols-2">
        {menuItems.map((dish) => {
          const qty = getQtyInCart(dish.id);
          const withinBudget = activeCircle ? dish.price <= activeCircle.budgetPerPerson : true;
          return (
            <div key={dish.id} className="card p-4 flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <VegNonVegIcon isVeg={dish.isVeg} />
                  {dish.isBestseller && (
                    <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold text-brand-600">
                      Bestseller
                    </span>
                  )}
                  {activeCircle && (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        withinBudget ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {withinBudget ? 'Within budget' : 'Above cap'}
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 text-sm font-extrabold text-ink">{dish.name}</h3>
                <p className="mt-0.5 text-xs text-muted line-clamp-2">{dish.description}</p>
                <div className="mt-2.5 flex items-center gap-3">
                  <span className="text-sm font-extrabold text-ink">{formatINR(dish.price)}</span>
                  {dish.serves > 1 && (
                    <span className="text-[11px] font-semibold text-brand-600">
                      Serves {dish.serves}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center gap-2 shrink-0">
                <FoodImage
                  src={dish.image}
                  alt={dish.name}
                  className="h-24 w-24 rounded-2xl border border-[#F1EAE4]"
                />
                {qty > 0 ? (
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-500 bg-white px-2 py-1 shadow-sm -mt-4 relative z-10">
                    <button
                      onClick={() => handleDecrement(dish)}
                      disabled={busyItem === dish.id}
                      className="text-emerald-700 hover:text-red-600"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-4 text-center text-xs font-extrabold text-emerald-700">{qty}</span>
                    <button
                      onClick={() => handleAdd(dish)}
                      disabled={busyItem === dish.id}
                      className="text-emerald-700 hover:text-emerald-800"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => handleAdd(dish)}
                    disabled={busyItem === dish.id}
                    className="-mt-4 relative z-10 rounded-xl border border-emerald-300 bg-white px-5 py-1.5 text-xs font-extrabold text-emerald-700 shadow-sm hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all"
                  >
                    ADD
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sticky Bottom Cart Bar (Image 3 inspiration!) */}
      {cartTotalCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-2xl lg:left-[264px]">
          <Link
            to="/cart"
            className="flex items-center justify-between rounded-2xl bg-emerald-600 px-5 py-3.5 text-white shadow-xl hover:bg-emerald-700 transition-colors"
          >
            <div className="text-sm font-extrabold">
              {cartTotalCount} item{cartTotalCount === 1 ? '' : 's'} | {formatINR(cartItemTotal)}
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
              View Group Cart
              <ShoppingBag className="h-4 w-4" />
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
