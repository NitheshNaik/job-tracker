import { useState, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAntigravityMotion } from '../hooks/useAntigravityMotion';
import TextField from '../components/TextField';
import {
  AlertCircleIcon,
  ArrowRightIcon,
  LockIcon,
  MailIcon,
  SpinnerIcon,
  TrackrLogo,
  UserIcon,
} from '../components/Icons';

export default function Register() {
  const location = useLocation();
  const containerRef = useRef(null);
  const { register } = useAuth();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  useAntigravityMotion(containerRef, []);

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((err) => ({ ...err, [field]: '' }));
    setApiError('');
  };

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email address.';
    if (!form.password) e.password = 'Password is required.';
    else if (form.password.length < 6) e.password = 'Minimum 6 characters.';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const result = await register(form.name.trim(), form.email.trim(), form.password);
    // On success the route guard redirects as soon as the session is set
    if (!result.success) {
      setApiError(result.error);
      setLoading(false);
    }
  }

  return (
    <div
      ref={containerRef}
      className="min-h-dvh flex flex-col justify-center items-center px-4 py-10"
    >
      <div className="w-full max-w-[420px] space-y-6">
        <div className="ag-hero flex flex-col items-center text-center space-y-3">
          <Link to="/" aria-label="Back to Trackr home" className="isometric-tile rounded-[12px]">
            <TrackrLogo size={48} />
          </Link>
          <div className="space-y-1">
            <h1
              className="text-[28px] sm:text-[32px] font-bold leading-tight"
              style={{ color: 'var(--apple-text-primary)' }}
            >
              Create your account.
            </h1>
            <p className="text-[15px]" style={{ color: 'var(--apple-text-secondary)' }}>
              Start tracking your search in seconds.
            </p>
          </div>
        </div>

        <div className="ag-hero apple-card p-6 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <TextField
              label="Full name"
              icon={UserIcon}
              value={form.name}
              onChange={set('name')}
              placeholder="Jane Doe"
              autoComplete="name"
              error={errors.name}
            />
            <TextField
              label="Email"
              icon={MailIcon}
              type="email"
              value={form.email}
              onChange={set('email')}
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email}
            />
            <TextField
              label="Password"
              icon={LockIcon}
              type="password"
              value={form.password}
              onChange={set('password')}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              error={errors.password}
            />
            <TextField
              label="Confirm password"
              icon={LockIcon}
              type="password"
              value={form.confirm}
              onChange={set('confirm')}
              placeholder="Repeat your password"
              autoComplete="new-password"
              error={errors.confirm}
            />

            {apiError && (
              <div
                role="alert"
                className="flex items-center gap-2 px-3 py-2.5 rounded-[10px] text-[13px] font-medium"
                style={{ background: 'rgba(200, 30, 30, 0.08)', color: 'var(--apple-accent-red)' }}
              >
                <AlertCircleIcon size={16} className="shrink-0" />
                <span>{apiError}</span>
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
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create account</span>
                  <ArrowRightIcon size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="ag-hero text-center text-[14px]" style={{ color: 'var(--apple-text-secondary)' }}>
          Already have an account?{' '}
          <Link
            to="/login"
            state={location.state?.from ? { from: location.state.from } : undefined}
            className="font-semibold hover:underline"
            style={{ color: 'var(--apple-link-blue)' }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
