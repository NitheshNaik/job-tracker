import { useState, useEffect } from 'react';
import {
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  DocumentIcon,
  ExternalLinkIcon,
  SpinnerIcon,
  TrashIcon,
  UserIcon,
} from './Icons';

// ─── Accessible Status Badge Tokens ───────────────────────────────────────────
const STATUS_BADGE = {
  Applied:      { bg: 'rgba(110, 110, 115, 0.10)', text: '#3C3C43' },
  Assessment:   { bg: 'rgba(180, 83, 9, 0.10)',    text: '#B45309' },
  Interviewing: { bg: 'rgba(0, 102, 204, 0.10)',   text: '#0066CC' },
  Offer:        { bg: 'rgba(30, 126, 52, 0.10)',   text: '#1E7E34' },
  Ghosted:      { bg: 'rgba(134, 134, 139, 0.12)', text: '#6E6E73' },
  Rejected:     { bg: 'rgba(200, 30, 30, 0.09)',   text: '#C81E1E' },
};

const AVATAR_PALETTE = [
  { bg: 'rgba(0, 102, 204, 0.10)', text: '#0066CC' },
  { bg: 'rgba(30, 126, 52, 0.10)', text: '#1E7E34' },
  { bg: 'rgba(180, 83, 9, 0.10)',  text: '#B45309' },
  { bg: 'rgba(29, 29, 31, 0.08)',  text: '#1D1D1F' },
  { bg: 'rgba(15, 118, 110, 0.10)', text: '#0F766E' },
  { bg: 'rgba(109, 40, 217, 0.10)', text: '#6D28D9' },
];

function getAvatarStyle(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

function formatDate(dateStr) {
  if (!dateStr) return 'Recently';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 'Recently';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ─── Status Picker Dialog / Bottom Sheet ──────────────────────────────────────
function StatusPickerModal({ company, currentStatus, onSelect, onClose }) {
  const statuses = ['Applied', 'Assessment', 'Interviewing', 'Offer', 'Ghosted', 'Rejected'];

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-dialog-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      style={{ background: 'rgba(29, 29, 31, 0.36)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-[20px] sm:rounded-[18px] p-5 sm:p-6 space-y-4 apple-glass-white border border-[rgba(29,29,31,0.08)] animate-sheet-in sm:animate-modal-in"
        style={{ boxShadow: 'var(--apple-shadow-modal)', paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="status-dialog-title" className="text-[17px] font-semibold" style={{ color: 'var(--apple-text-primary)' }}>
              Update status
            </h3>
            <p className="text-[13px] mt-0.5 truncate" style={{ color: 'var(--apple-text-secondary)' }}>
              {company}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close status dialog"
            className="w-9 h-9 rounded-full flex items-center justify-center transition-colors hover:bg-[rgba(29,29,31,0.06)] active:scale-95"
            style={{ color: 'var(--apple-text-secondary)' }}
          >
            <CloseIcon size={17} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {statuses.map((s) => {
            const badge = STATUS_BADGE[s] || STATUS_BADGE.Applied;
            const isActive = s === currentStatus;
            return (
              <button
                key={s}
                type="button"
                onClick={() => onSelect(s)}
                className="min-h-[44px] px-3.5 py-2.5 rounded-[12px] text-[13px] font-semibold text-left flex items-center justify-between transition-all duration-150 active:scale-[0.97]"
                style={{
                  background: badge.bg,
                  color: badge.text,
                  boxShadow: isActive ? `inset 0 0 0 1.5px ${badge.text}` : 'none',
                }}
              >
                <span>{s}</span>
                {isActive && <CheckIcon size={15} />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function JobCard({ job, onStatusUpdate, onDelete, highlighted, cardRef }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const company = job?.companyName?.trim() || 'Unknown Company';
  const title = job?.jobTitle?.trim() || 'Untitled Role';
  const status = job?.status || 'Applied';
  const source = job?.source || 'Other';
  const notes = job?.notes?.trim() || null;
  const referral = job?.referralContact?.trim() || null;
  const jobLink = job?.jobLink?.trim() || null;
  const resume = job?.resumeUsed?.trim() || null;

  const av = getAvatarStyle(company);
  const badge = STATUS_BADGE[status] || STATUS_BADGE.Applied;
  const busy = updating || deleting;

  async function handleStatusSelect(newStatus) {
    setPickerOpen(false);
    if (newStatus === status) return;
    setUpdating(true);
    try {
      await onStatusUpdate(job._id, newStatus);
    } finally {
      setUpdating(false);
    }
  }

  async function handleConfirmDelete() {
    if (!onDelete) return;
    setDeleting(true);
    try {
      await onDelete(job._id);
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <>
      <article
        ref={cardRef}
        className="ag-stagger-item apple-card apple-card-interactive p-5 flex flex-col justify-between gap-3.5"
        style={{
          boxShadow: highlighted
            ? '0 0 0 2px var(--apple-link-blue), var(--apple-shadow-hover)'
            : undefined,
          opacity: busy ? 0.6 : 1,
          pointerEvents: busy ? 'none' : 'auto',
        }}
      >
        <div className="space-y-3">
          {/* Top Row */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div
                className="w-10 h-10 rounded-[10px] flex items-center justify-center font-semibold text-[15px] shrink-0 uppercase"
                style={{ background: av.bg, color: av.text }}
                aria-hidden="true"
              >
                {company[0]}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h3
                    className="text-[15px] font-semibold leading-snug truncate"
                    style={{ color: 'var(--apple-text-primary)' }}
                  >
                    {company}
                  </h3>
                  {jobLink && (
                    <a
                      href={jobLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open job posting for ${company}`}
                      title="Open job posting"
                      className="shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-md transition-colors hover:bg-[rgba(0,102,204,0.08)]"
                      style={{ color: 'var(--apple-link-blue)' }}
                    >
                      <ExternalLinkIcon size={13} />
                    </a>
                  )}
                </div>
                <p
                  className="text-[13px] leading-snug truncate mt-0.5"
                  style={{ color: 'var(--apple-text-secondary)' }}
                >
                  {title}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              aria-label={`Status: ${status}. Click to change status`}
              className="inline-flex items-center gap-1 px-2.5 min-h-[30px] rounded-full text-[12px] font-semibold shrink-0 transition-all duration-150 active:scale-[0.96] hover:brightness-95"
              style={{ background: badge.bg, color: badge.text }}
            >
              {updating ? <SpinnerIcon size={12} /> : null}
              <span>{status}</span>
              <ChevronDownIcon size={12} />
            </button>
          </div>

          {/* Optional Metadata Tags */}
          {(referral || resume) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {referral && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] text-[11px] font-medium max-w-[190px]"
                  style={{ background: 'var(--apple-bg-light-gray)', color: 'var(--apple-text-secondary)' }}
                >
                  <UserIcon size={11} className="shrink-0" />
                  <span className="truncate">Ref: {referral}</span>
                </span>
              )}
              {resume && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] text-[11px] font-medium max-w-[160px]"
                  style={{ background: 'rgba(0, 102, 204, 0.08)', color: 'var(--apple-link-blue)' }}
                >
                  <DocumentIcon size={11} className="shrink-0" />
                  <span className="truncate">{resume}</span>
                </span>
              )}
            </div>
          )}

          {/* Optional Expandable Notes */}
          {notes && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="w-full text-left text-[13px] leading-relaxed rounded-[10px] px-3 py-2 transition-colors hover:bg-[rgba(118,118,128,0.12)]"
              style={{ background: 'var(--apple-bg-light-gray)', color: 'var(--apple-text-primary)' }}
            >
              <span className={expanded ? 'break-words block' : 'line-clamp-2 block'}>
                <span className="font-medium" style={{ color: 'var(--apple-text-secondary)' }}>
                  Notes:{' '}
                </span>
                {notes}
              </span>
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 flex items-center justify-between gap-2 border-t border-[rgba(29,29,31,0.08)]">
          <span
            className="text-[12px] font-medium truncate tabular-nums"
            style={{ color: 'var(--apple-text-secondary)' }}
          >
            {source} · {formatDate(job.dateApplied)}
          </span>

          {onDelete && (
            confirmDelete ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2.5 min-h-[30px] rounded-full text-[12px] font-medium transition-colors hover:bg-[rgba(29,29,31,0.06)]"
                  style={{ color: 'var(--apple-text-secondary)' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-2.5 min-h-[30px] rounded-full text-[12px] font-semibold transition-all active:scale-95"
                  style={{ background: 'rgba(200, 30, 30, 0.10)', color: 'var(--apple-accent-red)' }}
                >
                  Delete
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label={`Delete application for ${company}`}
                title="Delete application"
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-[rgba(200,30,30,0.08)] text-[#86868B] hover:text-[#C81E1E] shrink-0"
              >
                <TrashIcon size={14} />
              </button>
            )
          )}
        </div>
      </article>

      {pickerOpen && (
        <StatusPickerModal
          company={company}
          currentStatus={status}
          onSelect={handleStatusSelect}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </>
  );
}
