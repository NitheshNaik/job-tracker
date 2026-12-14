import { useNavigate } from 'react-router-dom';
import { BriefcaseIcon, PlusIcon, RefreshIcon, SearchIcon } from './Icons';

/**
 * Frosted Apple-glass empty state with isometric icon tile.
 */
export default function EmptyState({ isFiltered = false, onClearFilters }) {
  const navigate = useNavigate();

  return (
    <div className="apple-card flex flex-col items-center text-center py-12 px-6">
      <div
        className="isometric-tile w-14 h-14 rounded-[14px] flex items-center justify-center mb-5 border border-[rgba(0,102,204,0.12)]"
        style={{ background: 'rgba(0, 102, 204, 0.08)', color: 'var(--apple-link-blue)' }}
      >
        {isFiltered ? <SearchIcon size={24} /> : <BriefcaseIcon size={24} />}
      </div>

      <h3
        className="text-[20px] font-semibold tracking-tight mb-1.5"
        style={{ color: 'var(--apple-text-primary)' }}
      >
        {isFiltered ? 'No matching applications.' : 'Start your search.'}
      </h3>

      <p
        className="text-[15px] leading-relaxed max-w-[34ch] mb-6"
        style={{ color: 'var(--apple-text-secondary)' }}
      >
        {isFiltered
          ? 'No roles match your current search or filters.'
          : 'Log your first application to track responses, interviews, and follow-ups.'}
      </p>

      {isFiltered ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="btn-secondary"
        >
          <RefreshIcon size={15} />
          <span>Reset filters</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => navigate('/add')}
          className="btn-primary"
        >
          <PlusIcon size={16} />
          <span>Add application</span>
        </button>
      )}
    </div>
  );
}
