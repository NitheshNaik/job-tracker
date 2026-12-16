import { useState, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAntigravityMotion } from '../hooks/useAntigravityMotion';
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  MailIcon,
  SpinnerIcon,
  TrackrLogo,
} from '../components/Icons';

export default function ForgotPassword() {
  const containerRef = useRef(null);
  const emailId = useId();
  const { requestPasswordReset } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useAntigravityMotion(containerRef, [Boolean(successMessage)]);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Please enter your email address.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');
    const res = await requestPasswordReset(trimmed);
    setLoading(false);

    if (res.success) {
      setSuccessMessage(
        res.data?.message || 'If an account exists for this email, a reset link has been sent'
      );
    } else {
      setError(res.error);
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
              Reset your password.
            </h1>
            <p className="text-[15px]" style={{ color: 'var(--apple-text-secondary)' }}>
              Enter your email to receive a password reset link.
            </p>
          </div>
        </div>

        <div className="ag-hero apple-card p-6 space-y-4">
          {!successMessage ? (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={emailId}
                  className="text-[13px] font-medium"
                  style={{ color: 'var(--apple-text-primary)' }}
                >
                  Email
                </label>
                <div className="relative flex items-center">
                  <span
                    className="absolute left-3.5 pointer-events-none"
                    style={{ color: 'var(--apple-text-secondary)' }}
                  >
                    <MailIcon size={16} />
                  </span>
                  <input
                    id={emailId}
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full h-11 text-[15px] rounded-[10px] border border-transparent transition-colors duration-150"
                    style={{
                      background: 'var(--apple-bg-light-gray)',
                      color: 'var(--apple-text-primary)',
                      paddingLeft: '2.5rem',
                      paddingRight: '0.875rem',
                    }}
                  />
                </div>
              </div>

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

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? (
                  <>
                    <SpinnerIcon size={17} />
                    <span>Sending reset link...</span>
                  </>
                ) : (
                  <>
                    <span>Send reset link</span>
                    <ArrowRightIcon size={16} />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div
                role="status"
                className="flex items-start gap-3 p-3.5 rounded-[12px]"
                style={{ background: 'rgba(30, 126, 52, 0.08)', color: 'var(--apple-accent-green)' }}
              >
                <CheckCircleIcon size={19} className="shrink-0 mt-0.5" />
                <div className="text-[13px] leading-relaxed">
                  <p className="font-semibold">Check your email</p>
                  <p style={{ color: 'var(--apple-text-primary)' }} className="mt-0.5">
                    {successMessage}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSuccessMessage('');
                  setError('');
                }}
                className="btn-secondary w-full"
              >
                Try another email
              </button>
            </div>
          )}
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
