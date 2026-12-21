import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Star, Clock, Leaf, ArrowUpDown, Tag } from 'lucide-react';
import { restaurantService } from '../services';
import { formatINR } from '../utils/format';
import { FoodImage } from '../components/common/FoodImage';
import { DemoBanner, LoadingGrid, EmptyState } from '../components/common/UI';
import { BudgetHistogramSlider } from '../components/group/BudgetHistogramSlider';
import { UtensilsCrossed } from 'lucide-react';

const CUISINES = ['All', 'Biryani', 'North Indian', 'South Indian', 'Pizza', 'Burgers', 'Chinese'];

export default function ExploreFood() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('search') || '');
  const [cuisine, setCuisine] = useState(params.get('cuisine') || 'All');
  const [vegOnly, setVegOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(250);
  const [sort, setSort] = useState('rating');
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await restaurantService.list({
          search: search.trim() || undefined,
          cuisine: cuisine !== 'All' ? cuisine : undefined,
          vegOnly: vegOnly || undefined,
          maxPrice,
          sort,
        });
        setRestaurants(res.restaurants || []);
      } catch {
        setRestaurants([]);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [search, cuisine, vegOnly, maxPrice, sort]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Explore Food</h1>
          <p className="text-sm text-muted">
            Discover budget-friendly campus spots and check dishes within your per-person cap.
          </p>
        </div>
        <DemoBanner />
      </div>

      {/* Filter Bar (Image 4 & Image 5 inspiration) */}
      <div className="card p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setParams(e.target.value ? { search: e.target.value } : {});
              }}
              placeholder="Search restaurants or dishes..."
              className="input pl-10 rounded-full"
            />
          </div>

          <BudgetHistogramSlider value={maxPrice} onChange={setMaxPrice} min={90} max={350} step={10} />

          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
              vegOnly
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-[#E7DDD4] bg-white text-ink hover:border-emerald-400'
            }`}
          >
            <Leaf className="h-3.5 w-3.5" />
            Pure Veg
          </button>

          <div className="relative inline-flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-muted" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-full border border-[#E7DDD4] bg-white py-2 pl-8 pr-4 text-xs font-semibold text-ink outline-none focus:border-brand-500"
            >
              <option value="rating">Sort: Rating</option>
              <option value="affordability">Sort: Affordability</option>
              <option value="delivery">Sort: Fastest Delivery</option>
            </select>
          </div>
        </div>

        {/* Cuisine Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CUISINES.map((c) => (
            <button
              key={c}
              onClick={() => setCuisine(c)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                cuisine === c
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'bg-cream text-[#5C5955] hover:bg-brand-50 hover:text-brand-600'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid (Image 4 inspiration with "X dishes within budget") */}
      {loading ? (
        <LoadingGrid count={6} />
      ) : restaurants.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No matching restaurants found"
          description="Try clearing your search or raising your per-person budget slider."
          action={
            <button
              onClick={() => {
                setSearch('');
                setCuisine('All');
                setVegOnly(false);
                setMaxPrice(350);
              }}
              className="btn-secondary"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((r) => (
            <Link key={r.id} to={`/restaurants/${r.id}`} className="card-hover overflow-hidden flex flex-col group">
              <div className="relative">
                <FoodImage
                  src={r.image}
                  alt={r.name}
                  className="h-44 w-full transition-transform duration-300 group-hover:scale-105"
                />
                {r.offerText && (
                  <span className="absolute left-3 bottom-3 inline-flex items-center gap-1 rounded-lg bg-ink/85 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                    <Tag className="h-3 w-3 text-brand-400" />
                    {r.offerText}
                  </span>
                )}
                {r.vegOnly && (
                  <span className="absolute right-3 top-3 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                    Pure Veg
                  </span>
                )}
              </div>

              <div className="p-4 flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-extrabold text-ink truncate">{r.name}</h3>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                    <Star className="h-3 w-3 fill-emerald-600 text-emerald-600" />
                    {r.rating}
                  </span>
                </div>

                <p className="mt-1 truncate text-xs text-muted">{(r.cuisine || []).join(' · ')}</p>

                <div className="mt-2.5 flex items-center gap-3 text-xs text-[#5C5955]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-muted" />
                    {r.deliveryTime}
                  </span>
                  <span>•</span>
                  <span>{formatINR(r.costForTwo)} for two</span>
                  <span>•</span>
                  <span>{r.priceRange}</span>
                </div>

                {/* Image 4 style Budget Match Badge */}
                <div className="mt-auto pt-3">
                  <div
                    className={`rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between ${
                      r.dishesWithinBudget > 0
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/70'
                        : 'bg-amber-50 text-amber-800 border border-amber-200/70'
                    }`}
                  >
                    <span>
                      {r.dishesWithinBudget} dish{r.dishesWithinBudget === 1 ? '' : 'es'} under {formatINR(maxPrice)}
                    </span>
                    <span className="text-[11px] opacity-80">from {formatINR(r.minDishPrice)}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
