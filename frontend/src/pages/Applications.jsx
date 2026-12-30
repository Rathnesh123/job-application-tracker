import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  fetchApplications,
  updateApplication,
  deleteApplication,
  extractApiError,
} from '../services/api';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/constants';
import { exportApplicationsToCsv } from '../utils/exportCsv';
import FilterBar from '../components/FilterBar';
import ApplicationTable from '../components/ApplicationTable';
import ApplicationCardGrid from '../components/ApplicationCardGrid';
import ConfirmModal from '../components/ConfirmModal';
import { TableSkeleton } from '../components/Skeleton';
import {
  PlusIcon,
  AlertCircleIcon,
  DownloadIcon,
  ListIcon,
  GridIcon,
} from '../components/Icons';

const Applications = ({ showToast }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef(null);

  // Initialize filter state from URL query params so links/bookmarks preserve filters
  const initialStatus = APPLICATION_STATUSES.includes(searchParams.get('status'))
    ? searchParams.get('status')
    : 'All';
  const initialType = JOB_TYPES.includes(searchParams.get('jobType'))
    ? searchParams.get('jobType')
    : 'All';
  const initialSort = searchParams.get('sortBy') === 'date_asc' ? 'date_asc' : 'date_desc';

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search, filter & sort state
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [jobTypeFilter, setJobTypeFilter] = useState(initialType);
  const [sortBy, setSortBy] = useState(initialSort);

  // View toggle ('table' | 'grid')
  const [viewMode, setViewMode] = useState('table');

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Keyboard shortcut: press '/' anywhere (outside inputs) to jump to search
  useEffect(() => {
    const handleKeyDown = (event) => {
      const tag = event.target.tagName;
      if (event.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Debounce search input so we don't call the API on every single keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Keep URL query parameters synchronized with active filters
  useEffect(() => {
    const nextParams = {};
    if (debouncedSearch) nextParams.search = debouncedSearch;
    if (statusFilter !== 'All') nextParams.status = statusFilter;
    if (jobTypeFilter !== 'All') nextParams.jobType = jobTypeFilter;
    if (sortBy !== 'date_desc') nextParams.sortBy = sortBy;
    setSearchParams(nextParams, { replace: true });
  }, [debouncedSearch, statusFilter, jobTypeFilter, sortBy, setSearchParams]);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchApplications({
        search: debouncedSearch,
        status: statusFilter,
        jobType: jobTypeFilter,
        sortBy,
      });
      setApplications(response.data || []);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, jobTypeFilter, sortBy]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setJobTypeFilter('All');
    setSortBy('date_desc');
  };

  const handleExportCsv = () => {
    if (!applications.length) {
      showToast('No applications to export.', 'info');
      return;
    }
    exportApplicationsToCsv(applications);
    showToast(`Exported ${applications.length} application(s) to CSV.`, 'success');
  };

  const handleQuickStatusChange = async (id, newStatus) => {
    try {
      const response = await updateApplication(id, { status: newStatus });
      setApplications((prev) =>
        prev.map((app) => (app._id === id ? response.data : app))
      );
      showToast(`Status updated to "${newStatus}".`, 'success');
    } catch (err) {
      showToast(extractApiError(err).message, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteApplication(deleteTarget._id);
      setApplications((prev) =>
        prev.filter((app) => app._id !== deleteTarget._id)
      );
      showToast(
        `Deleted application for ${deleteTarget.companyName}.`,
        'success'
      );
      setDeleteTarget(null);
    } catch (err) {
      showToast(extractApiError(err).message, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const hasActiveFilters =
    Boolean(debouncedSearch) || statusFilter !== 'All' || jobTypeFilter !== 'All';

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            Applications
            {!loading && (
              <span className="count-pill">{applications.length}</span>
            )}
          </h1>
          <p className="page-subtitle">
            Search, filter, update status, export CSV, and manage every application.
          </p>
        </div>
        <div className="page-header-actions">
          {/* View Toggle */}
          <div className="view-toggle" role="group" aria-label="Switch layout view">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              title="Table view"
              aria-pressed={viewMode === 'table'}
            >
              <ListIcon size={16} />
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Card grid view"
              aria-pressed={viewMode === 'grid'}
            >
              <GridIcon size={16} />
            </button>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleExportCsv}
            disabled={loading || applications.length === 0}
            title="Download visible applications as CSV"
          >
            <DownloadIcon size={15} />
            Export CSV
          </button>

          <Link to="/applications/new" className="btn btn-primary">
            <PlusIcon size={16} />
            Add Application
          </Link>
        </div>
      </div>

      <FilterBar
        search={search}
        status={statusFilter}
        jobType={jobTypeFilter}
        sortBy={sortBy}
        searchInputRef={searchInputRef}
        onSearchChange={setSearch}
        onStatusChange={setStatusFilter}
        onJobTypeChange={setJobTypeFilter}
        onSortChange={setSortBy}
        onReset={handleResetFilters}
      />

      {error && (
        <div className="alert-banner alert-error" role="alert">
          <div className="alert-content">
            <AlertCircleIcon size={18} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadApplications}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="card table-card">
          <TableSkeleton rows={6} />
        </div>
      ) : viewMode === 'table' ? (
        <div className="card table-card">
          <ApplicationTable
            applications={applications}
            onDelete={setDeleteTarget}
            onQuickStatusChange={handleQuickStatusChange}
            emptyTitle={
              hasActiveFilters
                ? 'No matching applications'
                : 'No applications yet'
            }
            emptyDescription={
              hasActiveFilters
                ? 'Try adjusting your company search, status filter, or job type.'
                : 'Click below to log your first job or internship application.'
            }
          />
        </div>
      ) : (
        <ApplicationCardGrid
          applications={applications}
          onDelete={setDeleteTarget}
          onQuickStatusChange={handleQuickStatusChange}
          emptyTitle={
            hasActiveFilters
              ? 'No matching applications'
              : 'No applications yet'
          }
          emptyDescription={
            hasActiveFilters
              ? 'Try adjusting your company search, status filter, or job type.'
              : 'Click below to log your first job or internship application.'
          }
        />
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Application?"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete your ${deleteTarget.jobRole} application at ${deleteTarget.companyName}? This action cannot be undone.`
            : ''
        }
        confirmLabel="Yes, Delete"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default Applications;
