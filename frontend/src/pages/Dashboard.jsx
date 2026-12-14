import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useJobStats } from '../hooks/useJobs';
import { useAntigravityMotion } from '../hooks/useAntigravityMotion';
import { SkeletonStat, SkeletonPipeline, SkeletonFollowUp } from '../components/SkeletonLoader';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import { ArrowRightIcon, CheckCircleIcon, PlusIcon, RefreshIcon } from '../components/Icons';

// ─── Monogram Avatar Palette ──────────────────────────────────────────────────
const AVATAR_PALETTE = [
  { bg: 'rgba(0, 102, 204, 0.10)', text: '#0066CC' },
  { bg: 'rgba(30, 126, 52, 0.10)', text: '#1E7E34' },
  { bg: 'rgba(180, 83, 9, 0.10)',  text: '#B45309' },
  { bg: 'rgba(29, 29, 31, 0.08)',  text: '#1D1D1F' },
  { bg: 'rgba(15, 118, 110, 0.10)', text: '#0F766E' },
  { bg: 'rgba(109, 40, 217, 0.10)', text: '#6D28D9' },
];

const PIPELINE_STAGES = [
  { key: 'Applied',      color: '#6E6E73', tint: 'rgba(110, 110, 115, 0.10)' },
  { key: 'Assessment',   color: '#B45309', tint: 'rgba(180, 83, 9, 0.10)' },
  { key: 'Interviewing', color: '#0066CC', tint: 'rgba(0, 102, 204, 0.10)' },
  { key: 'Offer',        color: '#1E7E34', tint: 'rgba(30, 126, 52, 0.10)' },
  { key: 'Ghosted',      color: '#86868B', tint: 'rgba(134, 134, 139, 0.12)' },
  { key: 'Rejected',     color: '#C81E1E', tint: 'rgba(200, 30, 30, 0.09)' },
];

function getAvatarStyle(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

function daysAgo(dateStr) {
  if (!dateStr) return 0;
  const ms = Date.now() - new Date(dateStr).getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}

function KpiCard({ label, value, detail, tone = 'neutral' }) {
  const detailColor =
    tone === 'positive'
      ? 'var(--apple-accent-green)'
      : tone === 'accent'
        ? 'var(--apple-link-blue)'
        : 'var(--apple-text-secondary)';

  return (
    <div className="ag-stagger-item apple-card apple-card-interactive p-5 flex flex-col justify-between gap-3">
      <span className="text-[13px] font-medium" style={{ color: 'var(--apple-text-secondary)' }}>
        {label}
      </span>
      <div
        className="text-[32px] sm:text-[34px] font-bold leading-none tabular-nums"
        style={{ color: 'var(--apple-text-primary)', letterSpacing: '-0.025em' }}
      >
        {value}
      </div>
      <span className="text-[12px] font-medium tabular-nums" style={{ color: detailColor }}>
        {detail}
      </span>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const { stats, loading, error, refetch } = useJobStats();

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const total = stats?.totalApplied ?? 0;
  const statusCounts = stats?.statusCounts || {};
  const responses = (statusCounts.Interviewing ?? 0) + (statusCounts.Offer ?? 0) + (statusCounts.Rejected ?? 0);
  const activePipeline = (statusCounts.Assessment ?? 0) + (statusCounts.Interviewing ?? 0) + (statusCounts.Offer ?? 0);
  const responseRate = stats?.responseRate ?? 0;
  const thisMonth = stats?.appliedThisMonth ?? 0;
  const lastMonth = stats?.appliedLastMonth ?? 0;
  const monthDiff = thisMonth - lastMonth;
  const followUps = stats?.needingFollowUp || [];

  useAntigravityMotion(containerRef, [loading, total, followUps.length]);

  const monthDetail =
    lastMonth > 0
      ? `${monthDiff >= 0 ? `+${monthDiff}` : monthDiff} vs last month`
      : thisMonth > 0
        ? 'Active this month'
        : 'No applications yet';

  return (
    <div ref={containerRef} className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8 space-y-8">
      {/* ── Page Header ──────────────────────────────────────────────────── */}
      <section className="ag-hero flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[13px] font-medium" style={{ color: 'var(--apple-text-secondary)' }}>
            {today}
          </p>
          <h1
            className="text-[32px] sm:text-[38px] font-bold leading-tight"
            style={{ color: 'var(--apple-text-primary)' }}
          >
            Dashboard
          </h1>
          <p className="text-[15px]" style={{ color: 'var(--apple-text-secondary)' }}>
            Every application. In focus.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={refetch}
            disabled={loading}
            aria-label="Refresh dashboard statistics"
            title="Refresh"
            className="btn-secondary !px-0 w-11 h-11 shrink-0"
          >
            <RefreshIcon size={17} className={loading ? 'animate-spin' : ''} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/add')}
            className="btn-primary shrink-0"
          >
            <PlusIcon size={17} />
            <span>Add application</span>
          </button>
        </div>
      </section>

      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {/* ── Primary KPI Grid ─────────────────────────────────────────────── */}
      <section aria-labelledby="kpi-heading" className="space-y-3">
        <h2 id="kpi-heading" className="text-[14px] font-semibold" style={{ color: 'var(--apple-text-primary)' }}>
          Overview
        </h2>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <SkeletonStat />
            <SkeletonStat />
            <SkeletonStat />
            <SkeletonStat />
          </div>
        ) : !error && (
          <div className="ag-stagger-group grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <KpiCard
              label="Total applied"
              value={total}
              detail={thisMonth > 0 ? `+${thisMonth} this month` : '0 this month'}
              tone={thisMonth > 0 ? 'positive' : 'neutral'}
            />
            <KpiCard
              label="Response rate"
              value={`${responseRate}%`}
              detail={responses === 1 ? '1 response received' : `${responses} responses received`}
              tone={responses > 0 ? 'accent' : 'neutral'}
            />
            <KpiCard
              label="Active pipeline"
              value={activePipeline}
              detail={`${statusCounts.Interviewing ?? 0} interviewing · ${statusCounts.Offer ?? 0} offers`}
              tone={activePipeline > 0 ? 'accent' : 'neutral'}
            />
            <KpiCard
              label="This month"
              value={thisMonth}
              detail={monthDetail}
              tone={monthDiff > 0 ? 'positive' : 'neutral'}
            />
          </div>
        )}
      </section>

      {/* ── Pipeline Stage Breakdown ─────────────────────────────────────── */}
      {loading ? (
        <SkeletonPipeline />
      ) : !error && total > 0 && (
        <section aria-labelledby="pipeline-heading" className="ag-scroll-panel apple-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="pipeline-heading" className="text-[16px] font-semibold" style={{ color: 'var(--apple-text-primary)' }}>
                Pipeline breakdown
              </h2>
              <p className="text-[13px] mt-0.5" style={{ color: 'var(--apple-text-secondary)' }}>
                Select any stage to filter your applications.
              </p>
            </div>
            <span className="text-[13px] font-medium tabular-nums" style={{ color: 'var(--apple-text-secondary)' }}>
              {total} total
            </span>
          </div>

          <div
            className="w-full h-2.5 rounded-full overflow-hidden flex gap-0.5"
            style={{ background: 'rgba(118, 118, 128, 0.10)' }}
            aria-hidden="true"
          >
            {PIPELINE_STAGES.map(({ key, color }) => {
              const count = statusCounts[key] ?? 0;
              if (count === 0) return null;
              const pct = (count / total) * 100;
              return (
                <div
                  key={key}
                  style={{ width: `${pct}%`, background: color }}
                  className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-300"
                />
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {PIPELINE_STAGES.map(({ key, color, tint }) => {
              const count = statusCounts[key] ?? 0;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => navigate(`/jobs?status=${encodeURIComponent(key)}`)}
                  className="text-left p-3 rounded-[12px] border border-[rgba(29,29,31,0.08)] transition-all duration-150 hover:border-[rgba(29,29,31,0.18)] hover:-translate-y-0.5 active:scale-[0.98] min-h-[44px]"
                  style={{ background: count > 0 ? tint : 'var(--apple-bg-elevated)' }}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[12px] font-medium truncate" style={{ color: 'var(--apple-text-secondary)' }}>
                      {key}
                    </span>
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} aria-hidden="true" />
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
                    <span className="text-[18px] font-semibold" style={{ color: 'var(--apple-text-primary)' }}>
                      {count}
                    </span>
                    <span className="text-[12px]" style={{ color: 'var(--apple-text-tertiary)' }}>
                      {pct}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Follow-up Queue ──────────────────────────────────────────────── */}
      <section aria-labelledby="followup-heading" className="ag-scroll-panel space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 id="followup-heading" className="text-[16px] font-semibold" style={{ color: 'var(--apple-text-primary)' }}>
              Needs follow-up
            </h2>
            {!loading && followUps.length > 0 && (
              <span
                className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 text-[12px] font-semibold rounded-full tabular-nums"
                style={{ background: 'rgba(180, 83, 9, 0.12)', color: 'var(--apple-accent-orange)' }}
              >
                {followUps.length}
              </span>
            )}
          </div>

          {!loading && total > 0 && (
            <button
              type="button"
              onClick={() => navigate('/jobs')}
              className="inline-flex items-center gap-1 min-h-[36px] px-2 rounded-lg text-[14px] font-medium transition-colors hover:underline"
              style={{ color: 'var(--apple-link-blue)' }}
            >
              <span>View all</span>
              <ArrowRightIcon size={14} />
            </button>
          )}
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            <SkeletonFollowUp />
            <SkeletonFollowUp />
          </div>
        )}

        {!loading && !error && followUps.length === 0 && total > 0 && (
          <div className="apple-card p-5 flex items-center gap-4">
            <div
              className="w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0"
              style={{ background: 'rgba(30, 126, 52, 0.10)', color: 'var(--apple-accent-green)' }}
            >
              <CheckCircleIcon size={20} />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold" style={{ color: 'var(--apple-text-primary)' }}>
                All caught up
              </p>
              <p className="text-[13px] mt-0.5" style={{ color: 'var(--apple-text-secondary)' }}>
                No applications have waited over 14 days without an update.
              </p>
            </div>
          </div>
        )}

        {!loading && !error && followUps.length > 0 && (
          <div className="ag-stagger-group grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {followUps.map((job) => {
              const av = getAvatarStyle(job.companyName);
              const days = daysAgo(job.dateApplied);
              return (
                <button
                  key={job._id}
                  type="button"
                  onClick={() => navigate(`/jobs?highlight=${job._id}`)}
                  className="ag-stagger-item apple-card apple-card-interactive p-4 flex items-center justify-between gap-3 text-left w-full active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className="w-10 h-10 rounded-[10px] font-semibold flex items-center justify-center shrink-0 text-[15px]"
                      style={{ background: av.bg, color: av.text }}
                      aria-hidden="true"
                    >
                      {(job.companyName?.[0] ?? '?').toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-semibold leading-tight truncate" style={{ color: 'var(--apple-text-primary)' }}>
                        {job.companyName}
                      </p>
                      <p className="text-[13px] leading-tight truncate mt-0.5" style={{ color: 'var(--apple-text-secondary)' }}>
                        {job.jobTitle}
                      </p>
                      <p className="text-[12px] mt-1 font-medium tabular-nums" style={{ color: 'var(--apple-text-tertiary)' }}>
                        Applied {days}d ago
                      </p>
                    </div>
                  </div>
                  <span
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-semibold shrink-0"
                    style={{ background: 'rgba(0, 102, 204, 0.08)', color: 'var(--apple-link-blue)' }}
                  >
                    <span>Review</span>
                    <ArrowRightIcon size={13} />
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {!loading && !error && total === 0 && <EmptyState isFiltered={false} />}
    </div>
  );
}
