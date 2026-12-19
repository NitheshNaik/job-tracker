import { useState, useId, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAntigravityMotion } from '../hooks/useAntigravityMotion';
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  LockIcon,
  MailIcon,
  SpinnerIcon,
  TrackrLogo,
} from '../components/Icons';

function AuthInput({ label, icon: Icon, type = 'text', value, onChange, placeholder, autoComplete, footer }) {
  const inputId = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="text-[13px] font-medium"
        style={{ color: 'var(--apple-text-primary)' }}
      >
        {label}
      </label>
      <div className="relative flex items-center">
        {Icon && (
          <span
            className="absolute left-3.5 pointer-events-none"
            style={{ color: 'var(--apple-text-secondary)' }}
          >
            <Icon size={16} />
          </span>
        )}
        <input
          id={inputId}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full h-11 text-[15px] rounded-[10px] border border-transparent transition-colors duration-150"
          style={{
            background: 'var(--apple-bg-light-gray)',
            color: 'var(--apple-text-primary)',
            paddingLeft: Icon ? '2.5rem' : '0.875rem',
            paddingRight: '0.875rem',
          }}
        />
      </div>
      {footer}
    </div>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const containerRef = useRef(null);
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const resetSuccess = Boolean(location.state?.resetSuccess);
  const resetMessage =
    location.state?.resetMessage || 'Password updated. Sign in with your new password.';

  useAntigravityMotion(containerRef, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    setError('');
    const result = await login(email.trim(), password);
    setLoading(false);
    if (result.success) {
      navigate('/', { replace: true });
    } else {
      setError(result.error);
    }
  }

  return (
    <div
      ref={containerRef}
      className="min-h-dvh flex flex-col justify-center items-center px-4 py-10"
    >
      <div className="w-full max-w-[400px] space-y-6">
        <div className="ag-hero flex flex-col items-center text-center space-y-3">
          <Link to="/" aria-label="Back to Trackr home" className="isometric-tile rounded-[12px]">
            <TrackrLogo size={48} />
          </Link>
          <div className="space-y-1">
            <h1
              className="text-[28px] sm:text-[32px] font-bold leading-tight"
              style={{ color: 'var(--apple-text-primary)' }}
            >
              Sign in to Trackr.
            </h1>
            <p className="text-[15px]" style={{ color: 'var(--apple-text-secondary)' }}>
              Every application. Organized.
            </p>
          </div>
        </div>

        <div className="ag-hero apple-card p-6 space-y-4">
          {resetSuccess && (
            <div
              role="status"
              className="flex items-center gap-2 px-3 py-2.5 rounded-[10px] text-[13px] font-medium"
              style={{ background: 'rgba(30, 126, 52, 0.08)', color: 'var(--apple-accent-green)' }}
            >
              <CheckCircleIcon size={16} className="shrink-0" />
              <span>{resetMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <AuthInput
              label="Email"
              icon={MailIcon}
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="you@example.com"
              autoComplete="email"
            />
            <AuthInput
              label="Password"
              icon={LockIcon}
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
              footer={
                <div className="flex justify-end pt-0.5">
                  <Link
                    to="/forgot-password"
                    className="text-[12px] font-medium hover:underline"
                    style={{ color: 'var(--apple-link-blue)' }}
                  >
                    Forgot password?
                  </Link>
                </div>
              }
            />

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 px-3 py-2.5 rounded-[10px] text-[13px] font-medium"
                style={{ background: 'rgba(200, 30, 30, 0.08)', color: 'var(--apple-accent-red)' }}
              >
                <AlertCircleIcon size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2"
            >
              {loading ? (
                <>
                  <SpinnerIcon size={17} />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRightIcon size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="ag-hero text-center text-[14px]" style={{ color: 'var(--apple-text-secondary)' }}>
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold hover:underline"
            style={{ color: 'var(--apple-link-blue)' }}
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
