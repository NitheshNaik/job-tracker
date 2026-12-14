import { useState, useId, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/jobApi';
import { useAntigravityMotion } from '../hooks/useAntigravityMotion';
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  DocumentIcon,
  LinkIcon,
  SpinnerIcon,
} from '../components/Icons';

const STATUSES = ['Applied', 'Assessment', 'Interviewing', 'Offer', 'Ghosted', 'Rejected'];
const SOURCES = ['LinkedIn', 'Wellfound', 'Company Website', 'Referral', 'Cold Email', 'Other'];

function FormField({
  label,
  icon: Icon,
  type = 'text',
  value,
  onChange,
  placeholder,
  required,
  error,
}) {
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
        {required && (
          <span style={{ color: 'var(--apple-accent-red)' }} className="ml-0.5" aria-hidden="true">
            *
          </span>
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
          id={inputId}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="w-full h-11 text-[15px] rounded-[10px] border transition-colors duration-150"
          style={{
            background: error ? 'rgba(200, 30, 30, 0.05)' : 'var(--apple-bg-light-gray)',
            borderColor: error ? 'rgba(200, 30, 30, 0.45)' : 'transparent',
            color: 'var(--apple-text-primary)',
            paddingLeft: Icon ? '2.5rem' : '0.875rem',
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

function OptionGroup({ label, options, selected, onSelect }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-[13px] font-medium mb-1" style={{ color: 'var(--apple-text-primary)' }}>
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = selected === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onSelect(opt)}
              aria-pressed={active}
              className="px-3.5 min-h-[38px] rounded-full text-[13px] font-medium transition-all duration-150 active:scale-[0.97]"
              style={
                active
                  ? { background: 'var(--apple-bg-dark)', color: 'var(--apple-text-white)' }
                  : { background: 'var(--apple-bg-light-gray)', color: 'var(--apple-text-secondary)' }
              }
            >
              {opt}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function Toast({ type, message }) {
  const isError = type === 'error';
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-5 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[calc(100%-2rem)] flex items-center gap-3 px-4 py-3 rounded-[14px] apple-glass-white animate-fade-in"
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
      <p className="text-[13px] font-medium leading-snug break-words" style={{ color: 'var(--apple-text-primary)' }}>
        {message}
      </p>
    </div>
  );
}

const EMPTY = {
  companyName: '',
  company: '',
  jobTitle: '',
  title: '',
  jobLink: '',
  resumeUsed: '',
  status: 'Applied',
  source: 'LinkedIn',
  notes: '',
};

export default function AddJob() {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const notesId = useId();
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [errors, setErrors] = useState({});

  useAntigravityMotion(containerRef, []);

  const set = (field) => (e) => {
    const val = e.target.value;
    setForm((f) => {
      const next = { ...f, [field]: val };
      if (field === 'companyName') next.company = val;
      if (field === 'company') next.companyName = val;
      if (field === 'jobTitle') next.title = val;
      if (field === 'title') next.jobTitle = val;
      return next;
    });
    if (errors[field]) setErrors((err) => ({ ...err, [field]: null }));
  };

  const pick = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  function showToast(type, message) {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4500);
  }

  function validate() {
    const e = {};
    const companyVal = (form.companyName || form.company || '').trim();
    const titleVal = (form.jobTitle || form.title || '').trim();
    if (!companyVal) e.companyName = 'Company name is required.';
    if (!titleVal) e.jobTitle = 'Job title is required.';
    if (form.jobLink && !/^https?:\/\/.+/.test(form.jobLink.trim())) {
      e.jobLink = 'Enter a valid URL starting with http:// or https://.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const companyName = (form.companyName || form.company || '').trim();
      const jobTitle = (form.jobTitle || form.title || '').trim();
      const payload = {
        companyName,
        jobTitle,
        status: form.status || 'Applied',
        source: form.source || 'Other',
      };
      if (form.jobLink?.trim()) payload.jobLink = form.jobLink.trim();
      if (form.resumeUsed?.trim()) payload.resumeUsed = form.resumeUsed.trim();
      if (form.notes?.trim()) payload.notes = form.notes.trim();

      await api.post('/jobs', payload);
      showToast('success', 'Application saved.');
      setTimeout(() => navigate('/jobs'), 700);
    } catch (err) {
      let errorMsg = 'Failed to save application.';
      if (err.response?.data?.error) {
        errorMsg =
          typeof err.response.data.error === 'string'
            ? err.response.data.error
            : JSON.stringify(err.response.data.error);
      } else if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.code === 'ERR_NETWORK') {
        errorMsg = 'Cannot connect to backend server. Verify the server is running on port 5000.';
      } else if (err.message) {
        errorMsg = err.message;
      }
      showToast('error', errorMsg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {toast && <Toast type={toast.type} message={toast.message} />}

      <div ref={containerRef} className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-6 lg:py-8 space-y-6">
        <div className="ag-hero flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary !min-h-[40px] !px-3.5"
          >
            <ArrowLeftIcon size={15} />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setForm({ ...EMPTY });
              setErrors({});
            }}
            className="min-h-[40px] px-3 rounded-lg text-[14px] font-medium transition-colors hover:bg-[rgba(29,29,31,0.05)]"
            style={{ color: 'var(--apple-link-blue)' }}
          >
            Reset form
          </button>
        </div>

        <div className="ag-hero space-y-1">
          <h1
            className="text-[30px] sm:text-[34px] font-bold leading-tight"
            style={{ color: 'var(--apple-text-primary)' }}
          >
            New application
          </h1>
          <p className="text-[15px]" style={{ color: 'var(--apple-text-secondary)' }}>
            Log the role details, stage, and source in seconds.
          </p>
        </div>

        <form onSubmit={handleSave} noValidate className="ag-stagger-group space-y-5">
          <section className="ag-stagger-item apple-card p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                label="Company name"
                value={form.companyName}
                onChange={set('companyName')}
                placeholder="e.g. Stripe"
                required
                error={errors.companyName}
              />
              <FormField
                label="Job title"
                value={form.jobTitle}
                onChange={set('jobTitle')}
                placeholder="e.g. Senior Frontend Engineer"
                required
                error={errors.jobTitle}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                label="Job link"
                icon={LinkIcon}
                type="url"
                value={form.jobLink}
                onChange={set('jobLink')}
                placeholder="https://..."
                error={errors.jobLink}
              />
              <FormField
                label="Resume used"
                icon={DocumentIcon}
                value={form.resumeUsed}
                onChange={set('resumeUsed')}
                placeholder="e.g. Resume_2026_FE.pdf"
              />
            </div>
          </section>

          <section className="ag-stagger-item apple-card p-5 sm:p-6 space-y-5">
            <OptionGroup
              label="Stage"
              options={STATUSES}
              selected={form.status}
              onSelect={(v) => pick('status', v)}
            />
            <div className="border-t border-[rgba(29,29,31,0.06)] pt-5">
              <OptionGroup
                label="Source"
                options={SOURCES}
                selected={form.source}
                onSelect={(v) => pick('source', v)}
              />
            </div>
          </section>

          <section className="ag-stagger-item apple-card p-5 sm:p-6 space-y-2">
            <label
              htmlFor={notesId}
              className="text-[13px] font-medium block"
              style={{ color: 'var(--apple-text-primary)' }}
            >
              Notes
            </label>
            <textarea
              id={notesId}
              value={form.notes}
              onChange={set('notes')}
              placeholder="Key requirements, recruiter contact, compensation range..."
              rows={4}
              className="w-full p-3.5 text-[15px] rounded-[10px] resize-y border border-transparent transition-colors duration-150"
              style={{
                background: 'var(--apple-bg-light-gray)',
                color: 'var(--apple-text-primary)',
              }}
            />
          </section>

          <div className="ag-stagger-item flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-secondary w-full sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary w-full sm:w-auto sm:min-w-[190px]"
            >
              {saving ? (
                <>
                  <SpinnerIcon size={17} />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span>Save application</span>
                  <ArrowRightIcon size={16} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
