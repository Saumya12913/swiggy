import { Link } from 'react-router-dom';
import {
  Users,
  Sparkles,
  Wallet,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Clock,
  UtensilsCrossed,
  Calculator,
  Share2,
} from 'lucide-react';
import { PublicNavbar, Footer } from '../layouts/PublicLayout';
import { FoodImage } from '../components/common/FoodImage';
import { VegNonVegIcon } from '../components/common/VegNonVegIcon';

const STEPS = [
  {
    num: '01',
    icon: Share2,
    title: 'Start a Meal Circle',
    desc: 'Set your per-person budget, meal type, and hostel drop point. Share the unique join code with friends.',
  },
  {
    num: '02',
    icon: Sparkles,
    title: 'Collect & Match Preferences',
    desc: 'Everyone submits Veg/Non-Veg, cuisine, allergies, and max budget. Our matcher scores compatible combos.',
  },
  {
    num: '03',
    icon: Calculator,
    title: 'Split & Order Together',
    desc: 'Assign dishes in one shared cart, split delivery fees & taxes accurately, and confirm your group order.',
  },
];

const FEATURES = [
  {
    icon: Users,
    title: 'Smart Meal Circles',
    desc: 'No more chaotic WhatsApp polls. One room where everyone sees budgets, cravings, and order status.',
  },
  {
    icon: Sparkles,
    title: 'Transparent Group Matcher',
    desc: 'Rule-based compatibility scoring respects strict Veg choices, allergies, and individual price caps.',
  },
  {
    icon: Wallet,
    title: 'Live Cost Splitter',
    desc: 'Equal, item-based, or custom splits with shared delivery fees, platform charges, GST & coupon math.',
  },
  {
    icon: ShieldCheck,
    title: 'Swiggy MCP Ready',
    desc: 'Built with a clean backend MCP adapter and clearly labeled demo mode so judges can test end-to-end safely.',
  },
];

const PREVIEW_DISHES = [
  { name: 'Hyderabadi Chicken Biryani', price: '₹189', img: '/images/dish-biryani.jpg', veg: false, tag: 'Bestseller' },
  { name: 'Paneer Tikka Pizza (Med)', price: '₹229', img: '/images/dish-pizza.jpg', veg: true, tag: 'Serves 2' },
  { name: 'Double Crispy Burger', price: '₹169', img: '/images/dish-burger.jpg', veg: false, tag: '20% Off' },
  { name: 'Mysore Masala Dosa', price: '₹119', img: '/images/dish-dosa.jpg', veg: true, tag: 'Under ₹120' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <PublicNavbar />

      {/* HERO SECTION */}
      <section id="home" className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20 lg:px-8">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700">
              <Sparkles className="h-3.5 w-3.5" />
              One group. Different preferences. One affordable food plan.
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              Good Food. Better Buddies.{' '}
              <span className="text-brand-500">Smarter Budgets.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base text-muted sm:text-lg leading-relaxed">
              Bring your hostel friends together, discover dishes everyone loves, and make every late-night or lunch group order effortlessly affordable.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/register" className="btn-primary px-6 py-3.5 text-sm shadow-brand">
                Start a Meal Circle
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/explore" className="btn-secondary px-6 py-3.5 text-sm">
                <UtensilsCrossed className="h-4 w-4" />
                Explore Food
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#5C5955]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Veg, Non-Veg & Allergy Safe
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Split Delivery & GST Automatically
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                1-Click Demo Walkthrough
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="relative overflow-hidden rounded-[28px] border-4 border-white bg-white shadow-2xl">
              <FoodImage
                src="/images/hero-feast.jpg"
                alt="CampusBite group food spread"
                className="h-[340px] w-full sm:h-[420px]"
              />
              {/* Floating Product Summary Card */}
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/95 p-4 shadow-card backdrop-blur-sm">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-brand-600">
                    Active Sample Circle · CB-EXAM26
                  </p>
                  <p className="text-sm font-extrabold text-ink">
                    Hostel 4 Exam Night Dinner
                  </p>
                  <p className="text-xs text-muted">4 members · 2 Veg · 2 Non-Veg · Shared Delivery</p>
                </div>
                <div className="rounded-xl bg-emerald-50 px-3 py-2 text-right border border-emerald-200">
                  <p className="text-[10px] font-bold uppercase text-emerald-700">Per Person</p>
                  <p className="text-lg font-extrabold text-emerald-800">₹179</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-white border-y border-[#F1EAE4] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-500">
              How CampusBite Works
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              From group craving to fair bill in 3 steps
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ num, icon: Icon, title, desc }) => (
              <div key={num} className="card-hover p-6 relative">
                <span className="absolute right-5 top-5 text-3xl font-extrabold text-brand-100 select-none">
                  {num}
                </span>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-ink">{title}</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="about" className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-brand-500">
                Built for Campus Life
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink">
                Not another delivery app — your group decision layer.
              </h2>
              <p className="mt-3 text-sm text-muted leading-relaxed">
                Students waste time debating what to order and lose money paying separate delivery charges. CampusBite coordinates preferences, budgets, and cost splits before you checkout.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white border border-[#F1EAE4] p-4 shadow-soft">
                  <Clock className="h-5 w-5 text-brand-500" />
                  <p className="mt-2 text-sm font-bold text-ink">Faster Decisions</p>
                  <p className="text-xs text-muted">Instant compatibility ranking</p>
                </div>
                <div className="rounded-2xl bg-white border border-[#F1EAE4] p-4 shadow-soft">
                  <Wallet className="h-5 w-5 text-emerald-600" />
                  <p className="mt-2 text-sm font-bold text-ink">Transparent Math</p>
                  <p className="text-xs text-muted">No hidden rounding surprises</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {FEATURES.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="card-hover p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-ink">{title}</h3>
                  <p className="mt-1.5 text-sm text-muted leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT PREVIEW STRIP */}
      <section className="bg-white border-t border-[#F1EAE4] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-500">
                Sample Student Menu (Demo Data)
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
                Popular hostel picks under ₹250
              </h2>
            </div>
            <Link to="/explore" className="btn-secondary text-xs sm:text-sm">
              View All Demo Restaurants
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PREVIEW_DISHES.map((d) => (
              <Link key={d.name} to="/explore" className="card-hover p-4 group">
                <div className="relative overflow-hidden rounded-2xl bg-cream">
                  <FoodImage
                    src={d.img}
                    alt={d.name}
                    className="h-40 w-full transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-lg bg-brand-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                    {d.tag}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-1.5">
                  <VegNonVegIcon isVeg={d.veg} />
                  <p className="truncate text-sm font-bold text-ink">{d.name}</p>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-base font-extrabold text-brand-600">{d.price}</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500 text-white text-sm font-bold">
                    +
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[28px] bg-gradient-to-br from-brand-500 to-brand-600 px-6 py-12 text-center text-white shadow-brand sm:px-12">
            <h2 className="text-2xl font-extrabold sm:text-4xl">
              Ready for your next hostel feast?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/90 sm:text-base">
              Launch a demo account in one click to explore Meal Circles, preference matching, group carts, and smart bill splitting.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-600 shadow-sm hover:bg-brand-50 transition-colors"
              >
                Try 1-Click Demo Login
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition-colors"
              >
                Create Student Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
