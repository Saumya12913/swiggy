import { Link } from 'react-router-dom';
import { Logo, DemoBanner } from '../components/common/UI';
import { useAuth } from '../context/AuthContext';

export const PublicNavbar = () => {
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-[#F1EAE4] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#5C5955]">
          <a href="#home" className="hover:text-brand-600 transition-colors">Home</a>
          <a href="#how-it-works" className="hover:text-brand-600 transition-colors">How It Works</a>
          <Link to="/explore" className="hover:text-brand-600 transition-colors">Explore Food</Link>
          <a href="#about" className="hover:text-brand-600 transition-colors">About</a>
        </nav>

        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn-primary py-2 text-xs sm:text-sm">
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost text-xs sm:text-sm font-semibold">
                Login
              </Link>
              <Link to="/register" className="btn-primary py-2 text-xs sm:text-sm">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export const Footer = () => (
  <footer className="border-t border-[#F1EAE4] bg-white">
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted leading-relaxed">
            CampusBite is a student-focused group decision and budget coordination layer designed to work alongside the Swiggy Food ecosystem.
          </p>
          <div className="mt-4">
            <DemoBanner compact />
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-ink">Product</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link to="/circles/create" className="hover:text-brand-600">Create Meal Circle</Link></li>
            <li><Link to="/explore" className="hover:text-brand-600">Explore Restaurants</Link></li>
            <li><Link to="/recommendations" className="hover:text-brand-600">Smart Recommendations</Link></li>
            <li><Link to="/cart" className="hover:text-brand-600">Budget Splitter</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-ink">Campus Access</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link to="/login" className="hover:text-brand-600">Student Login</Link></li>
            <li><Link to="/register" className="hover:text-brand-600">Register</Link></li>
            <li><Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link></li>
          </ul>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#F1EAE4] pt-6 text-xs text-muted">
        <p>© 2026 CampusBite. Built for college students in India — Hackathon MVP.</p>
        <p>One group. Different preferences. One affordable food plan.</p>
      </div>
    </div>
  </footer>
);
