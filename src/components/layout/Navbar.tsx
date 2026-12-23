import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Briefcase, Menu, Moon, Sun, X, PlusCircle, LayoutDashboard, User, LogOut } from 'lucide-react';
import { useThemeStore } from '../../stores/useThemeStore';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/jobs', label: 'Browse Jobs' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
];

export function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { isDark, toggleTheme } = useThemeStore();
  const { user, signOut } = useAuth();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
      isActive
        ? 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/60'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Briefcase className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>JobNest</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>

          <div className="hidden lg:flex items-center gap-2">
            {user ? (
              <>
                {user.role === 'employer' && (
                  <Link to="/post-job">
                    <Button size="sm" leftIcon={<PlusCircle className="h-4 w-4" aria-hidden="true" />}>
                      Post a Job
                    </Button>
                  </Link>
                )}
                <Link to="/dashboard">
                  <Button variant="outline" size="sm" leftIcon={<LayoutDashboard className="h-4 w-4" aria-hidden="true" />}>
                    Dashboard
                  </Button>
                </Link>
                <Link to="/profile" aria-label="My Profile">
                  <Button variant="ghost" size="sm" leftIcon={<User className="h-4 w-4" aria-hidden="true" />}>
                    {user.fullName.split(' ')[0]}
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={signOut} aria-label="Sign out">
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline" size="sm">Sign In</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            {drawerOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {drawerOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden dark:border-slate-800 dark:bg-slate-950"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setDrawerOpen(false)}
                className={linkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setDrawerOpen(false)}>
                  <Button variant="outline" fullWidth>Dashboard</Button>
                </Link>
                <Link to="/profile" onClick={() => setDrawerOpen(false)}>
                  <Button variant="ghost" fullWidth>Profile</Button>
                </Link>
                {user.role === 'employer' && (
                  <Link to="/post-job" onClick={() => setDrawerOpen(false)}>
                    <Button fullWidth>Post a Job</Button>
                  </Link>
                )}
                <Button variant="danger" fullWidth onClick={() => { signOut(); setDrawerOpen(false); }}>
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setDrawerOpen(false)}>
                  <Button variant="outline" fullWidth>Sign In</Button>
                </Link>
                <Link to="/register" onClick={() => setDrawerOpen(false)}>
                  <Button fullWidth>Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
