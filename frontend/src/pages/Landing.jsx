import { useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAntigravityMotion } from '../hooks/useAntigravityMotion';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ClockIcon,
  DashboardIcon,
  RefreshIcon,
  ShieldIcon,
  SlidersIcon,
  TrackrLogo,
} from '../components/Icons';

const PREVIEW_STAGES = ['Applied', 'Assessment', 'Interviewing', 'Offer'];

const STATUS_STYLE = {
  Applied:      { bg: 'rgba(110, 110, 115, 0.10)', text: '#3C3C43' },
  Assessment:   { bg: 'rgba(180, 83, 9, 0.10)',    text: '#B45309' },
  Interviewing: { bg: 'rgba(0, 102, 204, 0.10)',   text: '#0066CC' },
  Offer:        { bg: 'rgba(30, 126, 52, 0.10)',   text: '#1E7E34' },
};

const INITIAL_PREVIEW_JOBS = [
  { id: '1', company: 'Stripe', role: 'Frontend Engineer', source: 'Referral', daysAgo: 3, status: 'Interviewing' },
  { id: '2', company: 'Linear', role: 'Product Engineer', source: 'Company Website', daysAgo: 6, status: 'Assessment' },
  { id: '3', company: 'Figma', role: 'Design Technologist', source: 'LinkedIn', daysAgo: 16, status: 'Applied' },
  { id: '4', company: 'Vercel', role: 'UI Systems Engineer', source: 'Wellfound', daysAgo: 11, status: 'Offer' },
];

const USES = [
  {
    step: '01',
    title: 'Replace scattered spreadsheets',
    description:
      'Log every application in seconds with company, role, source, link, resume version, and notes. Browse chronologically across Last 7 days, This month, and Older.',
    detail: 'Instant search + source & stage filters',
  },
  {
    step: '02',
    title: 'Spot which channels actually convert',
    description:
      'Track applications across LinkedIn, Wellfound, referrals, cold email, and company sites to see where interviews and offers originate.',
    detail: 'Live response rate & stage breakdown',
  },
  {
    step: '03',
    title: 'Never miss a 14-day follow-up',
    description:
      'Applications still marked Applied after 14 days automatically surface in your follow-up queue so promising roles never go quiet unnoticed.',
    detail: 'Automatic follow-up queue',
  },
];

const FEATURES = [
  {
    icon: DashboardIcon,
    title: 'Live pipeline analytics',
    description:
      'View total applications, response rate, active pipeline, and month-over-month counts in one clear dashboard.',
  },
  {
    icon: SlidersIcon,
    title: 'One-tap stage updates',
    description:
      'Move roles cleanly between Applied, Assessment, Interviewing, Offer, Ghosted, and Rejected as replies arrive.',
  },
  {
    icon: ClockIcon,
    title: '14-day follow-up alerts',
    description:
      'Highlights stalled applications automatically and jumps straight to the matching card when you click Review.',
  },
  {
    icon: ShieldIcon,
    title: 'Private account security',
    description:
      'Your pipeline stays scoped to your account with encrypted passwords, JWT sessions, and self-service password reset.',
  },
];

export default function Landing() {
  const containerRef = useRef(null);
  const [previewJobs, setPreviewJobs] = useState(INITIAL_PREVIEW_JOBS);
  const [stageFilter, setStageFilter] = useState('All');

  useAntigravityMotion(containerRef, []);

  const stats = useMemo(() => {
    const total = previewJobs.length;
    const responses = previewJobs.filter(
      (j) => j.status === 'Interviewing' || j.status === 'Offer'
    ).length;
    const responseRate = total > 0 ? Math.round((responses / total) * 100) : 0;
    const followUps = previewJobs.filter(
      (j) => j.status === 'Applied' && j.daysAgo >= 14
    ).length;
    return { total, responses, responseRate, followUps };
  }, [previewJobs]);

  const visiblePreviewJobs = useMemo(() => {
    if (stageFilter === 'All') return previewJobs;
    return previewJobs.filter((j) => j.status === stageFilter);
  }, [previewJobs, stageFilter]);

  function cycleJobStatus(id) {
    setPreviewJobs((prev) =>
      prev.map((job) => {
        if (job.id !== id) return job;
        const idx = PREVIEW_STAGES.indexOf(job.status);
        const nextStatus = PREVIEW_STAGES[(idx + 1) % PREVIEW_STAGES.length];
        return { ...job, status: nextStatus };
      })
    );
  }

  function resetPreview() {
    setPreviewJobs(INITIAL_PREVIEW_JOBS);
    setStageFilter('All');
  }

  const isPreviewModified =
    stageFilter !== 'All' ||
    previewJobs.some((j, i) => j.status !== INITIAL_PREVIEW_JOBS[i].status);

  return (
    <div ref={containerRef} className="min-h-dvh flex flex-col">
      {/* ── Top Navigation ───────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 apple-glass border-b border-[rgba(29,29,31,0.08)]">
        <div className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 min-w-0 rounded-lg focus-visible:outline-offset-4"
          >
            <TrackrLogo size={30} />
            <span
              className="text-[17px] font-semibold tracking-tight"
              style={{ color: 'var(--apple-text-primary)' }}
            >
              Trackr
            </span>
          </Link>

          <nav aria-label="Landing Navigation" className="flex items-center gap-2 sm:gap-3">
            <a
              href="#uses"
              className="hidden sm:inline-flex items-center min-h-[40px] px-3 rounded-full text-[14px] font-medium transition-colors hover:bg-[rgba(29,29,31,0.05)]"
              style={{ color: 'var(--apple-text-secondary)' }}
            >
              Uses
            </a>
            <a
              href="#features"
              className="hidden sm:inline-flex items-center min-h-[40px] px-3 rounded-full text-[14px] font-medium transition-colors hover:bg-[rgba(29,29,31,0.05)]"
              style={{ color: 'var(--apple-text-secondary)' }}
            >
              Features
            </a>
            <Link
              to="/login"
              className="btn-secondary !min-h-[40px] !px-4"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="btn-primary !min-h-[40px] !px-4"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-20 space-y-20 lg:space-y-28">
        {/* ── Hero + Live Interactive Product Preview ────────────────────── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="ag-hero lg:col-span-6 space-y-6">
            <div className="space-y-4">
              <h1
                className="text-[36px] sm:text-[44px] lg:text-[48px] font-bold leading-[1.08]"
                style={{ color: 'var(--apple-text-primary)', letterSpacing: '-0.025em' }}
              >
                Track every application. Without the spreadsheet chaos.
              </h1>
              <p
                className="text-[16px] sm:text-[17px] leading-relaxed max-w-[54ch]"
                style={{ color: 'var(--apple-text-secondary)' }}
              >
                Log roles in seconds, monitor your real response rate, and catch applications waiting over 14 days before opportunities go cold.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/register" className="btn-primary">
                <span>Create free account</span>
                <ArrowRightIcon size={16} />
              </Link>
              <Link to="/login" className="btn-secondary">
                <span>Sign in</span>
              </Link>
            </div>

            <p className="text-[13px]" style={{ color: 'var(--apple-text-tertiary)' }}>
              Built for focused job searches. Try the interactive preview to see how stages update.
            </p>
          </div>

          {/* Interactive Mini-Workspace Preview */}
          <div className="ag-hero lg:col-span-6">
            <div className="apple-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <BriefcaseIcon size={16} className="text-[#0066CC]" />
                  <span
                    className="text-[14px] font-semibold"
                    style={{ color: 'var(--apple-text-primary)' }}
                  >
                    Interactive pipeline preview
                  </span>
                </div>
                {isPreviewModified ? (
                  <button
                    type="button"
                    onClick={resetPreview}
                    className="inline-flex items-center gap-1 text-[12px] font-medium px-2.5 py-1 rounded-full transition-colors hover:bg-[rgba(29,29,31,0.06)]"
                    style={{ color: 'var(--apple-link-blue)' }}
                  >
                    <RefreshIcon size={12} />
                    <span>Reset</span>
                  </button>
                ) : (
                  <span className="text-[12px]" style={{ color: 'var(--apple-text-tertiary)' }}>
                    Tap any status to test
                  </span>
                )}
              </div>

              {/* Live Calculated KPI Strip */}
              <div className="grid grid-cols-3 gap-2.5">
                <div
                  className="rounded-[12px] p-3 border border-[rgba(29,29,31,0.06)]"
                  style={{ background: 'var(--apple-bg-light-gray)' }}
                >
                  <p className="text-[11px] font-medium" style={{ color: 'var(--apple-text-secondary)' }}>
                    Tracked
                  </p>
                  <p
                    className="text-[20px] font-bold tabular-nums mt-0.5"
                    style={{ color: 'var(--apple-text-primary)' }}
                  >
                    {stats.total}
                  </p>
                </div>
                <div
                  className="rounded-[12px] p-3 border border-[rgba(29,29,31,0.06)]"
                  style={{ background: 'var(--apple-bg-light-gray)' }}
                >
                  <p className="text-[11px] font-medium" style={{ color: 'var(--apple-text-secondary)' }}>
                    Response rate
                  </p>
                  <p
                    className="text-[20px] font-bold tabular-nums mt-0.5"
                    style={{ color: 'var(--apple-link-blue)' }}
                  >
                    {stats.responseRate}%
                  </p>
                </div>
                <div
                  className="rounded-[12px] p-3 border border-[rgba(29,29,31,0.06)]"
                  style={{ background: 'var(--apple-bg-light-gray)' }}
                >
                  <p className="text-[11px] font-medium" style={{ color: 'var(--apple-text-secondary)' }}>
                    Follow-ups
                  </p>
                  <p
                    className="text-[20px] font-bold tabular-nums mt-0.5"
                    style={{
                      color:
                        stats.followUps > 0 ? 'var(--apple-accent-orange)' : 'var(--apple-accent-green)',
                    }}
                  >
                    {stats.followUps}
                  </p>
                </div>
              </div>

              {/* Stage Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {['All', ...PREVIEW_STAGES].map((stage) => {
                  const active = stageFilter === stage;
                  return (
                    <button
                      key={stage}
                      type="button"
                      onClick={() => setStageFilter(stage)}
                      aria-pressed={active}
                      className="shrink-0 px-3 min-h-[34px] rounded-full text-[12px] font-medium transition-all duration-150 active:scale-[0.97]"
                      style={
                        active
                          ? { background: 'var(--apple-bg-dark)', color: 'var(--apple-text-white)' }
                          : { background: 'var(--apple-bg-light-gray)', color: 'var(--apple-text-secondary)' }
                      }
                    >
                      {stage}
                    </button>
                  );
                })}
              </div>

              {/* Sample Interactive Rows */}
              <div className="space-y-2">
                {visiblePreviewJobs.length === 0 ? (
                  <div
                    className="rounded-[12px] py-6 px-4 text-center text-[13px]"
                    style={{ background: 'var(--apple-bg-light-gray)', color: 'var(--apple-text-secondary)' }}
                  >
                    No sample roles in {stageFilter}. Select All or tap another filter.
                  </div>
                ) : (
                  visiblePreviewJobs.map((job) => {
                    const badge = STATUS_STYLE[job.status] || STATUS_STYLE.Applied;
                    const needsFollowUp = job.status === 'Applied' && job.daysAgo >= 14;
                    return (
                      <div
                        key={job.id}
                        className="rounded-[12px] px-3.5 py-2.5 flex items-center justify-between gap-3 border border-[rgba(29,29,31,0.06)] bg-white/80"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[13px] font-semibold shrink-0"
                            style={{ background: 'rgba(0, 102, 204, 0.08)', color: 'var(--apple-link-blue)' }}
                            aria-hidden="true"
                          >
                            {job.company[0]}
                          </div>
                          <div className="min-w-0">
                            <p
                              className="text-[14px] font-semibold leading-tight truncate"
                              style={{ color: 'var(--apple-text-primary)' }}
                            >
                              {job.company}
                            </p>
                            <p
                              className="text-[12px] leading-tight truncate mt-0.5 tabular-nums"
                              style={{ color: 'var(--apple-text-secondary)' }}
                            >
                              {job.role} · {job.daysAgo}d ago
                              {needsFollowUp ? ' · Follow-up due' : ''}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => cycleJobStatus(job.id)}
                          aria-label={`Change sample status for ${job.company}, currently ${job.status}`}
                          className="inline-flex items-center gap-1 px-2.5 min-h-[32px] rounded-full text-[12px] font-semibold shrink-0 transition-all duration-150 active:scale-[0.95] hover:brightness-95"
                          style={{ background: badge.bg, color: badge.text }}
                        >
                          <span>{job.status}</span>
                          <ChevronDownIcon size={12} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ── Uses / How It Helps ────────────────────────────────────────── */}
        <section id="uses" aria-labelledby="uses-heading" className="ag-scroll-panel space-y-8 scroll-mt-24">
          <div className="max-w-[60ch] space-y-2">
            <h2
              id="uses-heading"
              className="text-[26px] sm:text-[32px] font-bold leading-tight"
              style={{ color: 'var(--apple-text-primary)' }}
            >
              Built for every stage of your job search.
            </h2>
            <p className="text-[15px] sm:text-[16px]" style={{ color: 'var(--apple-text-secondary)' }}>
              Whether you are applying to five targeted teams or fifty open roles, Trackr keeps your pipeline calm and legible.
            </p>
          </div>

          <div className="ag-stagger-group space-y-3">
            {USES.map((item) => (
              <div
                key={item.step}
                className="ag-stagger-item apple-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 max-w-[65ch]">
                  <span
                    className="font-mono text-[13px] font-semibold px-2.5 py-1 rounded-[8px] shrink-0 tabular-nums"
                    style={{ background: 'var(--apple-bg-light-gray)', color: 'var(--apple-link-blue)' }}
                  >
                    {item.step}
                  </span>
                  <div className="space-y-1">
                    <h3
                      className="text-[17px] font-semibold"
                      style={{ color: 'var(--apple-text-primary)' }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="text-[14px] leading-relaxed"
                      style={{ color: 'var(--apple-text-secondary)' }}
                    >
                      {item.description}
                    </p>
                  </div>
                </div>

                <span
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5 rounded-full self-start md:self-center shrink-0"
                  style={{ background: 'var(--apple-bg-light-gray)', color: 'var(--apple-text-primary)' }}
                >
                  <CheckCircleIcon size={14} className="text-[#1E7E34]" />
                  <span>{item.detail}</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Core Features ──────────────────────────────────────────────── */}
        <section id="features" aria-labelledby="features-heading" className="ag-scroll-panel space-y-8 scroll-mt-24">
          <div className="max-w-[60ch] space-y-2">
            <h2
              id="features-heading"
              className="text-[26px] sm:text-[32px] font-bold leading-tight"
              style={{ color: 'var(--apple-text-primary)' }}
            >
              Focused features, zero clutter.
            </h2>
            <p className="text-[15px] sm:text-[16px]" style={{ color: 'var(--apple-text-secondary)' }}>
              Every tool inside Trackr is designed to get you from logging a role to preparing for your next conversation.
            </p>
          </div>

          <div className="ag-stagger-group grid grid-cols-1 md:grid-cols-2 gap-4">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="ag-stagger-item apple-card apple-card-interactive p-6 flex items-start gap-4"
              >
                <div
                  className="w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0"
                  style={{ background: 'rgba(0, 102, 204, 0.08)', color: 'var(--apple-link-blue)' }}
                >
                  <Icon size={19} />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <h3
                    className="text-[17px] font-semibold"
                    style={{ color: 'var(--apple-text-primary)' }}
                  >
                    {title}
                  </h3>
                  <p
                    className="text-[14px] leading-relaxed"
                    style={{ color: 'var(--apple-text-secondary)' }}
                  >
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Bottom Call to Action ──────────────────────────────────────── */}
        <section className="ag-scroll-panel apple-card p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-[54ch]">
            <h2
              className="text-[24px] sm:text-[28px] font-bold leading-tight"
              style={{ color: 'var(--apple-text-primary)' }}
            >
              Ready to bring clarity to your search?
            </h2>
            <p className="text-[15px]" style={{ color: 'var(--apple-text-secondary)' }}>
              Create an account in seconds or sign in to pick up right where you left off.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link to="/register" className="btn-primary">
              <span>Get started</span>
              <ArrowRightIcon size={16} />
            </Link>
            <Link to="/login" className="btn-secondary">
              <span>Sign in</span>
            </Link>
          </div>
        </section>
      </main>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="border-t border-[rgba(29,29,31,0.08)]">
        <div className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px]">
          <p style={{ color: 'var(--apple-text-secondary)' }}>
            Trackr — Calm, organised job application tracking.
          </p>
          <div className="flex items-center gap-5">
            <Link
              to="/login"
              className="font-medium hover:underline"
              style={{ color: 'var(--apple-link-blue)' }}
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="font-medium hover:underline"
              style={{ color: 'var(--apple-link-blue)' }}
            >
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
