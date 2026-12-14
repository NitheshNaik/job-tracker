import { AlertCircleIcon, RefreshIcon } from './Icons';

/**
 * Accessible inline error banner with retry action.
 */
export default function ErrorBanner({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-[14px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in backdrop-blur-md"
      style={{
        background: 'rgba(200, 30, 30, 0.06)',
        border: '1px solid rgba(200, 30, 30, 0.20)',
      }}
    >
      <div className="flex items-start gap-3 min-w-0">
        <span className="shrink-0 mt-0.5" style={{ color: 'var(--apple-accent-red)' }}>
          <AlertCircleIcon size={18} />
        </span>
        <div className="min-w-0">
          <p className="text-[14px] font-semibold leading-snug break-words" style={{ color: 'var(--apple-accent-red)' }}>
            {message || 'Unable to connect to the server.'}
          </p>
          <p className="text-[12px] mt-0.5" style={{ color: 'var(--apple-text-secondary)' }}>
            Verify the API server and database connection, then try again.
          </p>
        </div>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="btn-secondary shrink-0 self-start sm:self-center !min-h-[38px] !px-3.5 !text-[13px]"
          style={{ color: 'var(--apple-accent-red)', borderColor: 'rgba(200, 30, 30, 0.24)' }}
        >
          <RefreshIcon size={14} />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}
