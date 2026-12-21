import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UtensilsCrossed,
  Sparkles,
  ShoppingBag,
  ReceiptText,
  UserCircle2,
  Settings,
  LogOut,
  Search,
  Bell,
  Menu,
  X,
  PlusCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCircle } from '../context/CircleContext';
import { useToast } from '../context/ToastContext';
import { Logo, DemoBanner } from '../components/common/UI';
import { RightOrderPanel } from '../components/dashboard/RightOrderPanel';
import { getInitials } from '../utils/format';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/circles', label: 'Meal Circles', icon: Users },
  { to: '/explore', label: 'Explore Food', icon: UtensilsCrossed },
  { to: '/recommendations', label: 'Smart Picks', icon: Sparkles },
  { to: '/cart', label: 'Group Cart', icon: ShoppingBag, badge: true },
  { to: '/orders', label: 'My Orders', icon: ReceiptText },
  { to: '/profile', label: 'Profile', icon: UserCircle2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { activeCart, circles } = useCircle();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const cartCount = (activeCart?.items || []).reduce((s, i) => s + i.quantity, 0);
  const showRightPanel = ['/dashboard', '/explore'].includes(location.pathname);

  const handleLogout = () => {
    logout();
    showToast('Logged out successfully', 'info');
    navigate('/');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      navigate(`/explore?search=${encodeURIComponent(globalSearch.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  const renderNavLinks = (onNavigate) => (
    <nav className="flex flex-col gap-1 px-3">
      {NAV_ITEMS.map(({ to, label, icon: Icon, badge }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-150 ${
              isActive
                ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/25'
                : 'text-[#5C5955] hover:bg-brand-50 hover:text-brand-600'
            }`
          }
        >
          <Icon className="h-[18px] w-[18px] shrink-0" />
          <span className="flex-1">{label}</span>
          {badge && cartCount > 0 && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white/90 px-1.5 text-[11px] font-bold text-brand-600 shadow-sm">
              {cartCount}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[240px] lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#F1EAE4] bg-white z-30">
        <div className="px-5 py-5">
          <button onClick={() => navigate('/dashboard')} className="text-left">
            <Logo />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-2">{renderNavLinks()}</div>

        {/* Orange Promo Card (Image 1 inspiration) */}
        <div className="px-4 pb-3">
          <div className="rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 p-4 text-white shadow-sm">
            <p className="text-xs font-extrabold leading-snug">
              Split delivery fees with your hostel squad
            </p>
            <p className="mt-1 text-[11px] text-white/85">
              {circles.length} active circle{circles.length === 1 ? '' : 's'} right now.
            </p>
            <button
              onClick={() => navigate('/circles/create')}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white py-2 text-xs font-bold text-brand-600 hover:bg-brand-50 transition-colors"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              New Circle
            </button>
          </div>
        </div>

        <div className="border-t border-[#F1EAE4] p-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-muted hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="h-[18px] w-[18px]" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-ink/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 flex w-64 flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#F1EAE4]">
              <Logo />
              <button onClick={() => setSidebarOpen(false)} className="text-muted hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4">
              {renderNavLinks(() => setSidebarOpen(false))}
            </div>
            <div className="border-t border-[#F1EAE4] p-3">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[240px] flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#F1EAE4] bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F1EAE4] text-ink lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block leading-tight">
              <p className="text-[11px] font-medium text-muted">
                Hey, {user?.name?.split(' ')[0] || 'Student'}
              </p>
              <p className="text-sm font-extrabold text-ink">Welcome Back!</p>
            </div>
          </div>

          <form onSubmit={handleSearchSubmit} className="order-3 w-full sm:order-2 sm:w-auto sm:flex-1 sm:max-w-md">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search biryani, dosa, pizza, restaurants..."
                className="w-full rounded-full border border-[#ECE4DC] bg-cream py-2 pl-10 pr-4 text-sm text-ink placeholder:text-[#A39B93] outline-none focus:border-brand-400 focus:bg-white transition-all"
              />
            </div>
          </form>

          <div className="order-2 flex items-center gap-2.5 sm:order-3">
            <div className="hidden xl:block">
              <DemoBanner compact />
            </div>
            <button
              onClick={() => navigate('/circles')}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#ECE4DC] bg-white text-[#5C5955] hover:border-brand-300 hover:text-brand-600 transition-colors"
              title="Meal Circles"
            >
              <Bell className="h-4 w-4" />
              {circles.length > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-500 ring-2 ring-white" />
              )}
            </button>
            <button
              onClick={() => navigate('/profile')}
              className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white shadow-sm ring-2 ring-brand-100 hover:scale-105 transition-transform"
              style={{ backgroundColor: user?.avatarColor || '#FC8019' }}
              title={user?.name}
            >
              {getInitials(user?.name)}
            </button>
          </div>
        </header>

        {/* Mobile/Tablet Demo Strip */}
        <div className="px-4 pt-3 xl:hidden sm:px-6">
          <DemoBanner compact />
        </div>

        {/* Page Body */}
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-7">
          <div className={`mx-auto max-w-[1400px] ${showRightPanel ? 'grid gap-6 xl:grid-cols-[1fr_320px]' : ''}`}>
            <div className="min-w-0">
              <Outlet />
            </div>
            {showRightPanel && (
              <div className="hidden xl:block">
                <div className="sticky top-[76px]">
                  <RightOrderPanel />
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
