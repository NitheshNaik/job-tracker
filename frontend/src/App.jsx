import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigationType } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import BottomNav from './components/BottomNav';
import { SpinnerIcon, TrackrLogo } from './components/Icons';
import Dashboard from './pages/Dashboard';
import JobForm from './pages/JobForm';
import JobList from './pages/JobList';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

function SplashLoader() {
  return (
    <div
      className="min-h-dvh flex flex-col items-center justify-center gap-4 spatial-grid"
      style={{ backgroundColor: 'var(--apple-bg-light-gray)' }}
      role="status"
      aria-label="Loading Trackr"
    >
      <div className="isometric-tile">
        <TrackrLogo size={48} />
      </div>
      <SpinnerIcon size={22} className="text-[#0066CC]" />
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { token, loading } = useAuth();
  const location = useLocation();

  if (loading) return <SplashLoader />;
  if (!token) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

function AuthRoute({ children }) {
  const { token, loading } = useAuth();
  const location = useLocation();
  if (loading) return <SplashLoader />;
  // After signing in, return to the page the user originally asked for
  if (token) return <Navigate to={location.state?.from ?? '/'} replace />;
  return children;
}

function HomeRoute() {
  const { token, loading } = useAuth();
  if (loading) return <SplashLoader />;
  return token ? <Dashboard /> : <Landing />;
}

function SpatialBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 spatial-grid"
    >
      {/* Subtle geometric spatial depth frames */}
      <div
        className="absolute -top-24 -right-24 w-96 h-96 rounded-[48px] border border-[rgba(29,29,31,0.06)] rotate-12"
        style={{ background: 'rgba(255, 255, 255, 0.38)' }}
      />
      <div
        className="absolute top-[45%] -left-28 w-80 h-80 rounded-[40px] border border-[rgba(0,102,204,0.06)] -rotate-12"
        style={{ background: 'rgba(255, 255, 255, 0.30)' }}
      />
    </div>
  );
}

function pageTitle(pathname) {
  if (pathname === '/jobs') return 'Applications · Trackr';
  if (pathname === '/add') return 'New application · Trackr';
  if (pathname.endsWith('/edit')) return 'Edit application · Trackr';
  if (pathname === '/login') return 'Sign in · Trackr';
  if (pathname === '/register') return 'Create account · Trackr';
  if (pathname === '/forgot-password' || pathname.startsWith('/reset-password')) return 'Reset password · Trackr';
  return 'Trackr';
}

function AppShell() {
  const { token, loading } = useAuth();
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const showNav = token && !loading && !pathname.startsWith('/reset-password');

  useEffect(() => {
    document.title = pageTitle(pathname);
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <div
      className="relative min-h-dvh flex flex-col overflow-x-clip"
      style={{ backgroundColor: 'var(--apple-bg-light-gray)' }}
    >
      <SpatialBackdrop />

      {showNav && <BottomNav />}

      <main
        className={`relative z-10 flex-1 min-w-0 ${
          showNav ? 'md:pl-60 pb-28 md:pb-10' : ''
        }`}
      >
        <Routes>
          <Route path="/login" element={<AuthRoute><Login /></AuthRoute>} />
          <Route path="/register" element={<AuthRoute><Register /></AuthRoute>} />
          <Route path="/forgot-password" element={<AuthRoute><ForgotPassword /></AuthRoute>} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          <Route path="/" element={<HomeRoute />} />
          <Route path="/add" element={<ProtectedRoute><JobForm key="new" /></ProtectedRoute>} />
          <Route path="/jobs/:id/edit" element={<ProtectedRoute><JobForm key="edit" /></ProtectedRoute>} />
          <Route path="/jobs" element={<ProtectedRoute><JobList /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppShell />
      </ToastProvider>
    </AuthProvider>
  );
}
