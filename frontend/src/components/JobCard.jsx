import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { STATUSES, STATUS_STYLE, formatDate, getAvatarStyle } from '../lib/jobs';
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  DocumentIcon,
  EditIcon,
  ExternalLinkIcon,
  SpinnerIcon,
  TrashIcon,
  UserIcon,
} from './Icons';

/**
 * Bottom sheet on phones, centred dialog on larger screens. A native modal
 * <dialog> sits above everything else and handles focus and Escape for us.
 */
function StatusPicker({ company, currentStatus, onSelect, onClose }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="status-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none sm:inset-0 sm:m-auto sm:h-fit sm:max-w-md rounded-t-[20px] sm:rounded-[18px] bg-white border border-[rgba(29,29,31,0.08)] backdrop:bg-[rgba(29,29,31,0.4)] animate-sheet-in sm:animate-modal-in"
      style={{ boxShadow: 'var(--apple-shadow-modal)' }}
    >
      <div className="p-5 sm:p-6 space-y-4" style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 id="status-dialog-title" className="text-[17px] font-semibold">Update status</h3>
            <p className="text-[13px] mt-0.5 truncate text-[#6E6E73]">{company}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 -mt-2 -mr-2 shrink-0 rounded-full flex items-center justify-center text-[#6E6E73] transition-colors hover:bg-[rgba(29,29,31,0.06)]"
          >
            <CloseIcon size={17} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {STATUSES.map((s) => {
            const style = STATUS_STYLE[s];
            const active = s === currentStatus;
            return (
              <button
                key={s}
                type="button"
                onClick={() => onSelect(s)}
                aria-pressed={active}
                className="min-h-[48px] px-3.5 rounded-[12px] text-[14px] font-semibold flex items-center justify-between transition-transform duration-150 active:scale-[0.97] hover:brightness-95"
                style={{
                  background: style.bg,
                  color: style.text,
                  boxShadow: active ? `inset 0 0 0 1.5px ${style.text}` : 'none',
                }}
              >
                <span>{s}</span>
                {active && <CheckIcon size={15} />}
              </button>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}

export default function JobCard({ job, onStatusUpdate, onDelete, highlighted, cardRef }) {
  const showToast = useToast();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const { companyName: company, jobTitle, status, source, notes, nextSteps, referralContact, resumeUsed } = job;
  // Older records may hold anything here; only ever link to web URLs.
  const jobLink = /^https?:\/\//i.test(job.jobLink || '') ? job.jobLink : null;
  const avatar = getAvatarStyle(company);
  const badge = STATUS_STYLE[status] || STATUS_STYLE.Applied;

  async function handleStatusSelect(next) {
    setPickerOpen(false);
    if (next === status) return;
    setBusy(true);
    const result = await onStatusUpdate(job._id, next);
    setBusy(false);
    if (result.success) showToast('success', `${company} moved to ${next}.`);
    else showToast('error', result.error);
  }

  async function handleDelete() {
    setBusy(true);
    const result = await onDelete(job._id);
    setBusy(false);
    setConfirmDelete(false);
    if (result.success) showToast('success', `${company} application deleted.`);
    else showToast('error', result.error);
  }

  return (
    <>
      <article
        ref={cardRef}
        aria-busy={busy}
        className="apple-card p-5 flex flex-col justify-between gap-3.5 min-w-0 scroll-mt-20 hover:!border-[rgba(29,29,31,0.2)]"
        style={{
          boxShadow: highlighted ? '0 0 0 2px var(--apple-link-blue), var(--apple-shadow-hover)' : undefined,
          opacity: busy ? 0.6 : 1,
          pointerEvents: busy ? 'none' : 'auto',
        }}
      >
        <div className="space-y-3 min-w-0">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-[10px] flex items-center justify-center font-semibold text-[15px] shrink-0 uppercase"
              style={{ background: avatar.bg, color: avatar.text }}
              aria-hidden="true"
            >
              {company[0]}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] font-semibold leading-snug line-clamp-2 break-words" title={company}>{company}</h3>
              <p className="text-[13px] leading-snug line-clamp-2 mt-0.5 text-[#6E6E73]" title={jobTitle}>{jobTitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              aria-label={`Status: ${status}. Change status for ${company}`}
              className="inline-flex items-center gap-1 px-3 min-h-[34px] rounded-full text-[12px] font-semibold shrink-0 transition-transform duration-150 active:scale-[0.96] hover:brightness-95"
              style={{ background: badge.bg, color: badge.text }}
            >
              {busy && <SpinnerIcon size={12} />}
              <span>{status}</span>
              <ChevronDownIcon size={12} />
            </button>
          </div>

          {nextSteps && (
            <p className="flex items-start gap-1.5 text-[13px] leading-relaxed break-words">
              <ArrowRightIcon size={13} className="shrink-0 mt-[4px] text-[#0066CC]" />
              <span className="min-w-0 break-words"><span className="font-semibold">Next:</span> {nextSteps}</span>
            </p>
          )}

          {(referralContact || resumeUsed) && (
            <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-[#6E6E73]">
              {referralContact && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] max-w-full bg-[#F0F0F3]">
                  <UserIcon size={11} className="shrink-0" />
                  <span className="truncate">{referralContact}</span>
                </span>
              )}
              {resumeUsed && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] max-w-full bg-[#F0F0F3]">
                  <DocumentIcon size={11} className="shrink-0" />
                  <span className="truncate">{resumeUsed}</span>
                </span>
              )}
            </div>
          )}

          {notes && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="w-full text-left text-[13px] leading-relaxed rounded-[10px] px-3 py-2 bg-[#F5F5F7] transition-colors hover:bg-[#EDEDF0]"
            >
              <span className={expanded ? 'block break-words whitespace-pre-line' : 'line-clamp-2 break-words'}>
                {notes}
              </span>
            </button>
          )}
        </div>

        <div className="pt-2.5 flex items-center justify-between gap-2 min-h-[47px] border-t border-[rgba(29,29,31,0.08)]">
          {confirmDelete ? (
            <>
              <span className="text-[13px] font-medium">Delete this application?</span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirmDelete(false)}
                  className="px-3 min-h-[36px] rounded-full text-[13px] font-medium text-[#6E6E73] transition-colors hover:bg-[rgba(29,29,31,0.06)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-3 min-h-[36px] rounded-full text-[13px] font-semibold text-white bg-[#C81E1E] transition-colors hover:bg-[#A91818]"
                >
                  Delete
                </button>
              </div>
            </>
          ) : (
            <>
              <span className="text-[12px] font-medium truncate tabular-nums text-[#6E6E73]">
                {source} · {formatDate(job.dateApplied)}
              </span>
              <div className="flex items-center shrink-0 -mr-2">
                {jobLink && (
                  <a
                    href={jobLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open job posting for ${company}`}
                    title="Open job posting"
                    className="icon-btn"
                  >
                    <ExternalLinkIcon size={15} />
                  </a>
                )}
                <Link
                  to={`/jobs/${job._id}/edit`}
                  aria-label={`Edit application for ${company}`}
                  title="Edit"
                  className="icon-btn"
                >
                  <EditIcon size={15} />
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  aria-label={`Delete application for ${company}`}
                  title="Delete"
                  className="icon-btn icon-btn-danger"
                >
                  <TrashIcon size={15} />
                </button>
              </div>
            </>
          )}
        </div>
      </article>

      {pickerOpen && (
        <StatusPicker
          company={company}
          currentStatus={status}
          onSelect={handleStatusSelect}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </>
  );
}
