import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  BriefcaseIcon,
  DashboardIcon,
  LogoutIcon,
  PlusIcon,
  TrackrLogo,
} from './Icons';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon, end: true },
  { to: '/jobs', label: 'Applications', icon: BriefcaseIcon, end: false },
  { to: '/add', label: 'New application', mobileLabel: 'Add', icon: PlusIcon, end: true },
];

export default function BottomNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initial = (user?.name || user?.email || 'U').charAt(0).toUpperCase();
  const displayName = user?.name || 'Account';
  const displayEmail = user?.email || '';

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <>
      {/* ── Mobile Top Bar (< md) ─────────────────────────────────────────── */}
      <header
        className="md:hidden sticky top-0 z-40 apple-glass border-b border-[rgba(29,29,31,0.08)] px-4 h-14 flex items-center justify-between"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <TrackrLogo size={28} />
          <span
            className="text-[16px] font-semibold tracking-tight truncate"
            style={{ color: 'var(--apple-text-primary)' }}
          >
            Trackr
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="text-[13px] font-medium truncate max-w-[140px]"
            style={{ color: 'var(--apple-text-secondary)' }}
          >
            {displayName}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            title="Sign out"
            className="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-150 active:scale-95 hover:bg-[rgba(29,29,31,0.05)]"
            style={{ color: 'var(--apple-text-secondary)' }}
          >
            <LogoutIcon size={18} />
          </button>
        </div>
      </header>

      {/* ── Desktop & Tablet Glass Sidebar (>= md) ────────────────────────── */}
      <aside
        aria-label="Primary Sidebar"
        className="hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 md:w-60 z-40 apple-glass-white border-r border-[rgba(29,29,31,0.08)]"
      >
        {/* Brand */}
        <div className="px-5 h-16 flex items-center gap-3 border-b border-[rgba(29,29,31,0.06)]">
          <div className="isometric-tile">
            <TrackrLogo size={30} />
          </div>
          <span
            className="text-[17px] font-semibold tracking-tight"
            style={{ color: 'var(--apple-text-primary)' }}
          >
            Trackr
          </span>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Main Navigation" className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 min-h-[44px] rounded-[10px] text-[14px] font-medium transition-all duration-150 active:scale-[0.98] ${
                  isActive
                    ? 'bg-[rgba(0,102,204,0.08)] text-[#0066CC] border border-[rgba(0,102,204,0.16)] font-semibold'
                    : 'text-[#6E6E73] border border-transparent hover:text-[#1D1D1F] hover:bg-[rgba(29,29,31,0.04)]'
                }`
              }
            >
              <Icon size={18} className="shrink-0" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-[rgba(29,29,31,0.08)] space-y-2">
          <div className="flex items-center gap-2.5 px-2 py-1.5 min-w-0">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-semibold text-white shrink-0"
              style={{ background: 'var(--apple-bg-dark)' }}
              aria-hidden="true"
            >
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <p
                className="text-[13px] font-semibold truncate leading-tight"
                style={{ color: 'var(--apple-text-primary)' }}
              >
                {displayName}
              </p>
              {displayEmail && (
                <p
                  className="text-[12px] truncate leading-tight mt-0.5"
                  style={{ color: 'var(--apple-text-secondary)' }}
                >
                  {displayEmail}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full min-h-[40px] px-3 rounded-[10px] flex items-center gap-2.5 text-[13px] font-medium transition-all duration-150 active:scale-[0.98] hover:bg-[rgba(200,30,30,0.06)] text-[#6E6E73] hover:text-[#C81E1E]"
          >
            <LogoutIcon size={16} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* ── Mobile Bottom Tab Bar (< md) ──────────────────────────────────── */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 apple-glass-white border-t border-[rgba(29,29,31,0.10)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="grid grid-cols-3 h-16 max-w-md mx-auto px-2">
          {NAV_ITEMS.map(({ to, label, mobileLabel, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 min-h-[44px] rounded-[12px] my-1 transition-all duration-150 active:scale-95 ${
                  isActive
                    ? 'text-[#0066CC] font-semibold'
                    : 'text-[#6E6E73] font-medium hover:text-[#1D1D1F]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`w-10 h-7 rounded-full flex items-center justify-center transition-colors duration-150 ${
                      isActive ? 'bg-[rgba(0,102,204,0.10)]' : 'bg-transparent'
                    }`}
                  >
                    <Icon size={18} />
                  </span>
                  <span className="text-[11px] leading-none">{mobileLabel || label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
