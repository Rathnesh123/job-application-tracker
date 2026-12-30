import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/constants';
import { SearchIcon, RefreshIcon, CloseIcon } from './Icons';

const FilterBar = ({
  search,
  status,
  jobType,
  sortBy,
  searchInputRef,
  onSearchChange,
  onStatusChange,
  onJobTypeChange,
  onSortChange,
  onReset,
}) => {
  const hasActiveFilters =
    Boolean(search) || status !== 'All' || jobType !== 'All' || sortBy !== 'date_desc';

  const activeChips = [];
  if (search.trim()) {
    activeChips.push({
      key: 'search',
      label: `Company: "${search.trim()}"`,
      onRemove: () => onSearchChange(''),
    });
  }
  if (status !== 'All') {
    activeChips.push({
      key: 'status',
      label: `Status: ${status}`,
      onRemove: () => onStatusChange('All'),
    });
  }
  if (jobType !== 'All') {
    activeChips.push({
      key: 'jobType',
      label: `Type: ${jobType}`,
      onRemove: () => onJobTypeChange('All'),
    });
  }
  if (sortBy !== 'date_desc') {
    activeChips.push({
      key: 'sortBy',
      label: 'Sort: Oldest First',
      onRemove: () => onSortChange('date_desc'),
    });
  }

  return (
    <div className="card" style={{ marginBottom: 20, padding: 16 }}>
      <div className="filter-bar" style={{ marginBottom: 0 }}>
        {/* Search by company name */}
        <div className="search-input-wrap">
          <span className="search-input-icon">
            <SearchIcon size={16} />
          </span>
          <label htmlFor="search-company" className="sr-only">
            Search by company name
          </label>
          <input
            ref={searchInputRef}
            id="search-company"
            type="search"
            className="form-control"
            placeholder="Search by company name... (press /)"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Status Filter */}
        <div>
          <label htmlFor="filter-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="filter-status"
            className="form-control"
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Job Type Filter */}
        <div>
          <label htmlFor="filter-jobtype" className="sr-only">
            Filter by job type
          </label>
          <select
            id="filter-jobtype"
            className="form-control"
            value={jobType}
            onChange={(e) => onJobTypeChange(e.target.value)}
          >
            <option value="All">All Job Types</option>
            {JOB_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Order */}
        <div>
          <label htmlFor="sort-date" className="sr-only">
            Sort by application date
          </label>
          <select
            id="sort-date"
            className="form-control"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="date_desc">Date: Newest First</option>
            <option value="date_asc">Date: Oldest First</option>
          </select>
        </div>

        {/* Reset Filters */}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onReset}
          disabled={!hasActiveFilters}
          title="Clear all filters"
        >
          <RefreshIcon size={15} />
          Reset
        </button>
      </div>

      {/* Dismissible Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="filter-chips" aria-label="Active filters">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className="filter-chip"
              onClick={chip.onRemove}
              title={`Remove filter ${chip.label}`}
            >
              <span>{chip.label}</span>
              <CloseIcon size={13} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default FilterBar;
