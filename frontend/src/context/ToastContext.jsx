import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertCircleIcon, CheckCircleIcon, CloseIcon } from '../components/Icons';

const ToastContext = createContext(null);

/** Lives above the router's pages, so a message survives navigation. */
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const showToast = useCallback((type, message) => {
    clearTimeout(timer.current);
    setToast({ type, message, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), type === 'error' ? 7000 : 3500);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const isError = toast?.type === 'error';

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="fixed z-[60] inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-6 flex justify-center pointer-events-none"
      >
        {toast && (
          <div
            key={toast.key}
            className="pointer-events-auto max-w-sm w-full flex items-center gap-3 pl-4 pr-2 py-2 rounded-[14px] bg-white animate-sheet-in"
            style={{
              boxShadow: 'var(--apple-shadow-modal)',
              border: `1px solid ${isError ? 'rgba(200, 30, 30, 0.24)' : 'rgba(30, 126, 52, 0.24)'}`,
            }}
          >
            <span
              className="shrink-0"
              style={{ color: isError ? 'var(--apple-accent-red)' : 'var(--apple-accent-green)' }}
            >
              {isError ? <AlertCircleIcon size={18} /> : <CheckCircleIcon size={18} />}
            </span>
            <p className="flex-1 min-w-0 text-[14px] font-medium leading-snug break-words">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss message"
              className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-[#6E6E73] hover:bg-[rgba(29,29,31,0.06)]"
            >
              <CloseIcon size={15} />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

/** Returns showToast(type: 'success' | 'error', message). */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
