import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useJobs } from '../hooks/useJobs';
import { SOURCES, STATUSES, daysAgo } from '../lib/jobs';
import JobCard from '../components/JobCard';
import { SkeletonCard } from '../components/SkeletonLoader';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import { CloseIcon, PlusIcon, RefreshIcon, SearchIcon } from '../components/Icons';

const SECTIONS = ['Last 7 days', 'Last 30 days', 'Older'];
const SEARCH_FIELDS = ['companyName', 'jobTitle', 'source', 'referralContact', 'nextSteps', 'notes'];

function sectionOf(job) {
  const days = daysAgo(job.dateApplied);
  if (days <= 7) return SECTIONS[0];
  if (days <= 30) return SECTIONS[1];
  return SECTIONS[2];
}

export default function JobList() {
  const { jobs, loaded, loading, refreshing, error, refetch, updateJobStatus, deleteJob } = useJobs();

  // Filters live in the URL so they survive a refresh, or a trip to the edit page
  const [params, setParams] = useSearchParams();
  // Typing needs an immediate update; URL updates are deferred by the router
  const [search, setSearch] = useState(() => params.get('q') || '');
  const status = STATUSES.includes(params.get('status')) ? params.get('status') : 'All';
  const source = SOURCES.includes(params.get('source')) ? params.get('source') : 'All';
  const sort = params.get('sort') === 'oldest' ? 'oldest' : 'newest';
  const highlightId = params.get('highlight');
  const highlightRef = useRef(null);

  function setFilter(key, value, defaultValue) {
    // Read the live URL: `params` lags behind when two filters change quickly
    const next = new URLSearchParams(window.location.search);
    if (value === defaultValue) next.delete(key);
    else next.set(key, value);
    next.delete('highlight');
    setParams(next, { replace: true });
  }

  function changeSearch(value) {
    setSearch(value);
    setFilter('q', value, '');
  }

  function clearFilters() {
    setSearch('');
    setParams(sort === 'oldest' ? { sort } : {}, { replace: true });
  }

  const hasFilters = status !== 'All' || source !== 'All' || search.trim() !== '';

  useEffect(() => {
    if (!loaded || !highlightId) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    highlightRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
  }, [loaded, highlightId]);

  // Everything except the status filter, so each status pill can show its count
  const matching = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter(
      (job) =>
        (source === 'All' || job.source === source) &&
        (!q || SEARCH_FIELDS.some((field) => (job[field] || '').toLowerCase().includes(q)))
    );
  }, [jobs, source, search]);

  const visible = useMemo(() => {
    const direction = sort === 'oldest' ? 1 : -1;
    const key = (job) => new Date(job.dateApplied || 0).getTime();
    return matching
      .filter((job) => status === 'All' || job.status === status)
      .sort((a, b) => direction * (key(a) - key(b) || new Date(a.createdAt) - new Date(b.createdAt)));
  }, [matching, status, sort]);

  const groups = (sort === 'oldest' ? [...SECTIONS].reverse() : SECTIONS)
    .map((label) => ({ label, items: visible.filter((job) => sectionOf(job) === label) }))
    .filter((group) => group.items.length > 0);

  const countFor = (s) => (s === 'All' ? matching.length : matching.filter((job) => job.status === s).length);

  return (
    <div className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[30px] sm:text-[36px] font-bold leading-tight">Applications</h1>
          <p className="text-[15px] text-[#6E6E73] tabular-nums" aria-live="polite">
            {!loaded
              ? 'Your job search, in one list.'
              : hasFilters
                ? `Showing ${visible.length} of ${jobs.length}`
                : `${jobs.length} tracked`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={refetch}
            disabled={refreshing}
            aria-label="Refresh applications"
            title="Refresh"
            className="btn-secondary !px-0 w-11 h-11 shrink-0"
          >
            <RefreshIcon size={17} className={refreshing ? 'animate-spin' : ''} />
          </button>
          <Link to="/add" className="btn-primary shrink-0">
            <PlusIcon size={17} />
            <span>Add application</span>
          </Link>
        </div>
      </header>

      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {jobs.length > 0 && (
        <section aria-label="Filters" className="apple-card p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <label htmlFor="job-search" className="sr-only">Search applications</label>
              <span className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-[#6E6E73]">
                <SearchIcon size={16} />
              </span>
              <input
                id="job-search"
                type="text"
                value={search}
                onChange={(e) => changeSearch(e.target.value)}
                placeholder="Search company, role, or notes"
                autoComplete="off"
                className="field h-11 pl-10 pr-11"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => changeSearch('')}
                  aria-label="Clear search"
                  className="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-[#6E6E73] hover:text-[#1D1D1F]"
                >
                  <CloseIcon size={15} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 md:flex gap-3">
              <select
                aria-label="Filter by source"
                value={source}
                onChange={(e) => setFilter('source', e.target.value, 'All')}
                className="field h-11 px-3 md:w-auto cursor-pointer"
              >
                <option value="All">All sources</option>
                {SOURCES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <select
                aria-label="Sort by date applied"
                value={sort}
                onChange={(e) => setFilter('sort', e.target.value, 'newest')}
                className="field h-11 px-3 md:w-auto cursor-pointer"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div role="group" aria-label="Filter by status" className="flex gap-1.5 overflow-x-auto p-1 -m-1 no-scrollbar flex-1 min-w-0">
              {['All', ...STATUSES].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFilter('status', s, 'All')}
                  aria-pressed={status === s}
                  className="chip min-h-[38px] shrink-0"
                >
                  {s}
                  <span className="ml-1.5 tabular-nums opacity-70">{countFor(s)}</span>
                </button>
              ))}
            </div>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="shrink-0 min-h-[38px] px-2.5 rounded-lg text-[13px] font-medium text-[#0066CC] hover:underline"
              >
                Clear
              </button>
            )}
          </div>
        </section>
      )}

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {loaded && visible.length === 0 && (
        <EmptyState isFiltered={jobs.length > 0} onClearFilters={clearFilters} />
      )}

      {groups.map(({ label, items }) => (
        <section key={label} aria-label={label} className="space-y-3">
          <h2 className="text-[14px] font-semibold px-0.5">
            {label} <span className="ml-1 font-medium tabular-nums text-[#6E6E73]">{items.length}</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {items.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                onStatusUpdate={updateJobStatus}
                onDelete={deleteJob}
                highlighted={job._id === highlightId}
                cardRef={job._id === highlightId ? highlightRef : null}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
