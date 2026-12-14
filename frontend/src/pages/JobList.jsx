import { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useJobs } from '../hooks/useJobs';
import { useAntigravityMotion } from '../hooks/useAntigravityMotion';
import JobCard from '../components/JobCard';
import { SkeletonCard } from '../components/SkeletonLoader';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import { CloseIcon, PlusIcon, RefreshIcon, SearchIcon } from '../components/Icons';

const STATUSES = ['All', 'Applied', 'Assessment', 'Interviewing', 'Offer', 'Ghosted', 'Rejected'];
const SOURCES = ['All Sources', 'LinkedIn', 'Wellfound', 'Company Website', 'Referral', 'Cold Email', 'Other'];
const SECTION_ORDER = ['Last 7 days', 'This month', 'Older'];

function groupJob(job) {
  if (!job.dateApplied) return 'Older';
  const ms = Date.now() - new Date(job.dateApplied).getTime();
  const days = Math.floor(ms / 86_400_000);
  if (days <= 7) return 'Last 7 days';
  if (days <= 31) return 'This month';
  return 'Older';
}

export default function JobList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const highlightId = searchParams.get('highlight');
  const statusParam = searchParams.get('status');
  const statusFilter = statusParam && STATUSES.includes(statusParam) ? statusParam : 'All';
  const highlightRef = useRef(null);
  const containerRef = useRef(null);

  const [sourceFilter, setSourceFilter] = useState('All Sources');
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');

  const { jobs, loading, error, refetch, updateJobStatus, deleteJob } = useJobs({
    status: statusFilter,
    source: sourceFilter,
    sort,
  });

  useEffect(() => {
    if (!loading && highlightId && highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [loading, highlightId]);

  const visibleJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter((j) => {
      const c = (j.companyName || '').toLowerCase();
      const t = (j.jobTitle || '').toLowerCase();
      const s = (j.source || '').toLowerCase();
      return c.includes(q) || t.includes(q) || s.includes(q);
    });
  }, [jobs, search]);

  const groups = useMemo(() => {
    return SECTION_ORDER.map((label) => ({
      label,
      items: visibleJobs.filter((j) => groupJob(j) === label),
    })).filter((g) => g.items.length > 0);
  }, [visibleJobs]);

  useAntigravityMotion(containerRef, [loading, groups.length, statusFilter, sourceFilter, sort]);

  const hasActiveFilters = statusFilter !== 'All' || sourceFilter !== 'All Sources' || search.trim() !== '';

  function handleStatusSelect(status) {
    const next = new URLSearchParams(searchParams);
    if (status === 'All') {
      next.delete('status');
    } else {
      next.set('status', status);
    }
    setSearchParams(next, { replace: true });
  }

  function clearFilters() {
    setSourceFilter('All Sources');
    setSearch('');
    setSearchParams({}, { replace: true });
  }

  return (
    <div ref={containerRef} className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8 space-y-6">
      {/* ── Page Header ──────────────────────────────────────────────────── */}
      <section className="ag-hero flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-baseline gap-2.5">
            <h1
              className="text-[32px] sm:text-[38px] font-bold leading-tight"
              style={{ color: 'var(--apple-text-primary)' }}
            >
              Applications
            </h1>
            {!loading && (
              <span
                className="text-[15px] font-medium tabular-nums"
                style={{ color: 'var(--apple-text-secondary)' }}
              >
                {visibleJobs.length}
              </span>
            )}
          </div>
          <p className="text-[15px]" style={{ color: 'var(--apple-text-secondary)' }}>
            Search, filter, and update status in place.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={refetch}
            disabled={loading}
            aria-label="Refresh applications"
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

      {/* ── Unified Page-Level Control Bar ───────────────────────────────── */}
      <section
        aria-label="Application filters"
        className="ag-hero apple-card p-3.5 sm:p-4 space-y-3"
      >
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <label htmlFor="job-search" className="sr-only">
              Search applications by company, role, or source
            </label>
            <span
              className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none"
              style={{ color: 'var(--apple-text-secondary)' }}
            >
              <SearchIcon size={16} />
            </span>
            <input
              id="job-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, role, or source..."
              className="w-full h-11 pl-10 pr-10 text-[14px] rounded-[10px] border border-transparent transition-colors duration-150"
              style={{
                background: 'var(--apple-bg-light-gray)',
                color: 'var(--apple-text-primary)',
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute inset-y-0 right-1.5 w-9 flex items-center justify-center rounded-lg transition-opacity hover:opacity-75"
                style={{ color: 'var(--apple-text-secondary)' }}
              >
                <CloseIcon size={15} />
              </button>
            )}
          </div>

          {/* Source Select & Sort Control */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex-1 sm:flex-initial">
              <label htmlFor="source-filter" className="sr-only">
                Filter by application source
              </label>
              <select
                id="source-filter"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="w-full sm:w-auto h-11 px-3.5 text-[13px] font-medium rounded-[10px] border border-[rgba(29,29,31,0.10)] bg-[#F5F5F7] text-[#1D1D1F] cursor-pointer"
              >
                {SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div
              role="group"
              aria-label="Sort order"
              className="flex items-center p-1 rounded-[10px] shrink-0"
              style={{ background: 'var(--apple-bg-light-gray)' }}
            >
              {[
                ['newest', 'Newest'],
                ['oldest', 'Oldest'],
              ].map(([val, label]) => {
                const active = sort === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSort(val)}
                    aria-pressed={active}
                    className="px-3 min-h-[36px] text-[13px] font-medium rounded-[8px] transition-all duration-150 active:scale-[0.97]"
                    style={
                      active
                        ? {
                            background: 'var(--apple-bg-white)',
                            color: 'var(--apple-text-primary)',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                          }
                        : { color: 'var(--apple-text-secondary)' }
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center justify-between gap-3 pt-1 border-t border-[rgba(29,29,31,0.06)]">
          <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar flex-1 min-w-0">
            {STATUSES.map((s) => {
              const active = statusFilter === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleStatusSelect(s)}
                  aria-pressed={active}
                  className="shrink-0 px-3.5 min-h-[36px] rounded-full text-[13px] font-medium transition-all duration-150 active:scale-[0.97]"
                  style={
                    active
                      ? { background: 'var(--apple-bg-dark)', color: 'var(--apple-text-white)' }
                      : { background: 'var(--apple-bg-light-gray)', color: 'var(--apple-text-secondary)' }
                  }
                >
                  {s}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="shrink-0 min-h-[36px] px-2.5 rounded-lg text-[13px] font-medium transition-opacity hover:opacity-75"
              style={{ color: 'var(--apple-accent-red)' }}
            >
              Reset
            </button>
          )}
        </div>
      </section>

      {/* ── Loading Skeletons ────────────────────────────────────────────── */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {/* ── Empty State ──────────────────────────────────────────────────── */}
      {!loading && !error && visibleJobs.length === 0 && (
        <EmptyState isFiltered={hasActiveFilters} onClearFilters={clearFilters} />
      )}

      {/* ── Grouped Applications Grid ────────────────────────────────────── */}
      {!loading && !error && groups.length > 0 && (
        <div className="space-y-8">
          {groups.map(({ label, items }) => (
            <section key={label} className="ag-stagger-group space-y-3">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="text-[14px] font-semibold" style={{ color: 'var(--apple-text-primary)' }}>
                  {label}
                </h2>
                <span className="text-[13px] font-medium tabular-nums" style={{ color: 'var(--apple-text-secondary)' }}>
                  {items.length} {items.length === 1 ? 'application' : 'applications'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {items.map((job) => {
                  const isHighlighted = job._id === highlightId;
                  return (
                    <JobCard
                      key={job._id}
                      job={job}
                      onStatusUpdate={updateJobStatus}
                      onDelete={deleteJob}
                      highlighted={isHighlighted}
                      cardRef={isHighlighted ? highlightRef : null}
                    />
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
