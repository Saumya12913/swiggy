import { BrowserRouter, HashRouter, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';

const Router =
  import.meta.env.VITE_DEMO_STATIC === 'true' ||
  (typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io'))
    ? HashRouter
    : BrowserRouter;
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { CircleProvider } from './context/CircleContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { PublicNavbar, Footer } from './layouts/PublicLayout';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import MealCircles from './pages/MealCircles';
import CreateCircle from './pages/CreateCircle';
import JoinCircle from './pages/JoinCircle';
import CircleRoom from './pages/CircleRoom';
import ExploreFood from './pages/ExploreFood';
import RestaurantDetails from './pages/RestaurantDetails';
import Recommendations from './pages/Recommendations';
import GroupCart from './pages/GroupCart';
import MyOrders from './pages/MyOrders';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center gap-2 text-sm font-semibold text-muted">
        <Loader2 className="h-5 w-5 animate-spin text-brand-500" />
        Loading CampusBite...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Public or Dashboard shell for Explore/Restaurant pages
const AdaptiveExploreShell = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center gap-2 text-sm font-semibold text-muted">
        <Loader2 className="h-5 w-5 animate-spin text-brand-500" />
        Loading CampusBite...
      </div>
    );
  }
  if (isAuthenticated) {
    return <DashboardLayout />;
  }
  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <ToastProvider>
        <AuthProvider>
          <CircleProvider>
            <Routes>
              {/* Public Marketing & Auth Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* Public or Dashboard Explore Routes */}
              <Route element={<AdaptiveExploreShell />}>
                <Route path="/explore" element={<ExploreFood />} />
                <Route path="/restaurants/:id" element={<RestaurantDetails />} />
              </Route>

              {/* Protected Student Dashboard Routes */}
              <Route
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/circles" element={<MealCircles />} />
                <Route path="/circles/create" element={<CreateCircle />} />
                <Route path="/circles/join" element={<JoinCircle />} />
                <Route path="/circles/:id" element={<CircleRoom />} />
                <Route path="/recommendations" element={<Recommendations />} />
                <Route path="/cart" element={<GroupCart />} />
                <Route path="/orders" element={<MyOrders />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </CircleProvider>
        </AuthProvider>
      </ToastProvider>
    </Router>
  );
}
