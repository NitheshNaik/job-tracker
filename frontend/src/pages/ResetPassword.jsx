import { useState, useId, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAntigravityMotion } from '../hooks/useAntigravityMotion';
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  LockIcon,
  SpinnerIcon,
  TrackrLogo,
} from '../components/Icons';

function PasswordInput({ label, value, onChange, placeholder, autoComplete, error }) {
  const inputId = useId();
  const errorId = `${inputId}-error`;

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
        <span
          className="absolute left-3.5 pointer-events-none"
          style={{ color: error ? 'var(--apple-accent-red)' : 'var(--apple-text-secondary)' }}
        >
          <LockIcon size={16} />
        </span>
        <input
          id={inputId}
          type="password"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="w-full h-11 text-[15px] rounded-[10px] border transition-colors duration-150"
          style={{
            background: error ? 'rgba(200, 30, 30, 0.05)' : 'var(--apple-bg-light-gray)',
            borderColor: error ? 'rgba(200, 30, 30, 0.45)' : 'transparent',
            color: 'var(--apple-text-primary)',
            paddingLeft: '2.5rem',
            paddingRight: '0.875rem',
          }}
        />
      </div>
      {error && (
        <p id={errorId} className="text-[12px] flex items-center gap-1" style={{ color: 'var(--apple-accent-red)' }}>
          <AlertCircleIcon size={13} />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export default function ResetPassword() {
  const navigate = useNavigate();
  const { token } = useParams();
  const containerRef = useRef(null);
  const { resetPassword } = useAuth();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  useAntigravityMotion(containerRef, []);

  function validate() {
    const e = {};
    if (!password) e.password = 'New password is required.';
    else if (password.length < 6) e.password = 'Password must be at least 6 characters.';
    if (password !== confirm) e.confirm = 'Passwords do not match.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    if (!token) {
      setApiError('Reset link is invalid or has expired');
      return;
    }

    setLoading(true);
    setApiError('');
    const res = await resetPassword(token, password);
    setLoading(false);

    if (res.success) {
      navigate('/login', {
        replace: true,
        state: {
          resetSuccess: true,
          resetMessage: res.message || 'Password reset successful. You can now sign in.',
        },
      });
    } else {
      setApiError(res.error);
    }
  }

  return (
    <div
      ref={containerRef}
      className="min-h-dvh flex flex-col justify-center items-center px-4 py-10"
    >
      <div className="w-full max-w-[420px] space-y-6">
        <div className="ag-hero flex flex-col items-center text-center space-y-3">
          <div className="isometric-tile">
            <TrackrLogo size={48} />
          </div>
          <div className="space-y-1">
            <h1
              className="text-[28px] sm:text-[32px] font-bold leading-tight"
              style={{ color: 'var(--apple-text-primary)' }}
            >
              Choose a new password.
            </h1>
            <p className="text-[15px]" style={{ color: 'var(--apple-text-secondary)' }}>
              Enter a strong password for your Trackr account.
            </p>
          </div>
        </div>

        <div className="ag-hero apple-card p-6 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <PasswordInput
              label="New password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((err) => ({ ...err, password: '' }));
                setApiError('');
              }}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              error={errors.password}
            />

            <PasswordInput
              label="Confirm password"
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value);
                setErrors((err) => ({ ...err, confirm: '' }));
                setApiError('');
              }}
              placeholder="Repeat your new password"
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

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? (
                <>
                  <SpinnerIcon size={17} />
                  <span>Updating password...</span>
                </>
              ) : (
                <>
                  <span>Update password</span>
                  <ArrowRightIcon size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="ag-hero text-center text-[14px]" style={{ color: 'var(--apple-text-secondary)' }}>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-semibold hover:underline"
            style={{ color: 'var(--apple-link-blue)' }}
          >
            <ArrowLeftIcon size={14} />
            <span>Back to login</span>
          </Link>
        </p>
      </div>
    </div>
  );
}
