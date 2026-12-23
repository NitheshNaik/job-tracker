import { useId, useState } from 'react';
import { AlertCircleIcon, EyeIcon, EyeOffIcon } from './Icons';

/**
 * Labelled input used by every form. Password fields get a show/hide toggle.
 * Extra props (value, onChange, placeholder, autoComplete, max…) go to <input>.
 */
export default function TextField({ label, icon: Icon, type = 'text', error, required, footer, ...inputProps }) {
  const id = useId();
  const errorId = `${id}-error`;
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      <label htmlFor={id} className="text-[13px] font-medium" style={{ color: 'var(--apple-text-primary)' }}>
        {label}
        {required && (
          <span style={{ color: 'var(--apple-accent-red)' }} className="ml-0.5" aria-hidden="true">*</span>
        )}
      </label>

      <div className="relative flex items-center">
        {Icon && (
          <span
            className="absolute left-3.5 pointer-events-none"
            style={{ color: error ? 'var(--apple-accent-red)' : 'var(--apple-text-secondary)' }}
          >
            <Icon size={16} />
          </span>
        )}
        <input
          {...inputProps}
          id={id}
          type={isPassword && revealed ? 'text' : type}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`field h-11 ${Icon ? 'pl-10' : 'pl-3.5'} ${isPassword ? 'pr-12' : 'pr-3.5'}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            className="absolute right-0 w-11 h-11 flex items-center justify-center rounded-[10px] text-[#6E6E73] hover:text-[#1D1D1F] transition-colors"
          >
            {revealed ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className="text-[12px] flex items-center gap-1" style={{ color: 'var(--apple-accent-red)' }}>
          <AlertCircleIcon size={13} className="shrink-0" />
          <span>{error}</span>
        </p>
      )}
      {footer}
    </div>
  );
}
