import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ReceiptText, MapPin, Users, Loader2, UtensilsCrossed } from 'lucide-react';
import { orderService } from '../services';
import { formatINR, formatRelativeTime, STATUS_COLORS } from '../utils/format';
import { FoodImage } from '../components/common/FoodImage';
import { VegNonVegIcon } from '../components/common/VegNonVegIcon';
import { DemoBanner, EmptyState } from '../components/common/UI';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await orderService.list();
        setOrders(res.orders || []);
      } catch {
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-brand-500" /> Loading your orders...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">My Orders</h1>
          <p className="text-sm text-muted">
            Track consolidated Meal Circle orders and your individual payment contributions.
          </p>
        </div>
        <DemoBanner compact />
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No orders yet"
          description="Confirm a group cart inside any Meal Circle to see your order breakdown here."
          action={
            <Link to="/explore" className="btn-primary">
              <UtensilsCrossed className="h-4 w-4" /> Explore Food
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="card p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F1EAE4] pb-4">
                <div className="flex items-center gap-3">
                  <FoodImage
                    src={order.items?.[0]?.image}
                    alt={order.restaurantName}
                    className="h-14 w-14 rounded-2xl border border-[#F1EAE4]"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-extrabold text-ink">{order.restaurantName}</h2>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                          STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-0.5">
                      {order.orderCode} · {order.groupName} · {formatRelativeTime(order.createdAt)}
                    </p>
                    <p className="text-[11px] text-muted flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3" /> {order.deliveryAddress}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-[11px] font-bold uppercase text-muted">Your Share</p>
                  <p className="text-xl font-extrabold text-brand-600">
                    {formatINR(order.userShare || order.amount)}
                  </p>
                  <p className="text-[11px] text-muted">Group total: {formatINR(order.amount)}</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-[11px] font-bold uppercase text-muted mb-2">Items</p>
                  <div className="space-y-2">
                    {(order.items || []).map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <VegNonVegIcon isVeg={item.isVeg} size="sm" />
                          <span className="truncate font-semibold text-ink">
                            {item.quantity}× {item.name}
                          </span>
                        </div>
                        <span className="font-bold text-ink shrink-0">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-cream p-3.5">
                  <p className="text-[11px] font-bold uppercase text-muted flex items-center gap-1 mb-2">
                    <Users className="h-3.5 w-3.5 text-brand-500" /> Split Breakdown ({order.splitMode})
                  </p>
                  <div className="space-y-1.5">
                    {(order.memberBreakdown || []).map((m, i) => (
                      <div key={i} className="flex justify-between text-xs">
                        <span className="font-semibold text-ink">{m.name}</span>
                        <span className="font-bold text-emerald-700">{formatINR(m.totalShare)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
