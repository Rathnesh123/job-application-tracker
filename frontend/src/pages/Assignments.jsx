import { useState, useEffect, useCallback } from 'react';
import {
  fetchAssignments,
  fetchApplications,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  extractApiError,
} from '../services/api';
import { formatDate, toInputDate } from '../utils/constants';
import ConfirmModal from '../components/ConfirmModal';
import { TableSkeleton } from '../components/Skeleton';
import {
  PlusIcon,
  EditIcon,
  TrashIcon,
  ExternalLinkIcon,
  SearchIcon,
  AlertCircleIcon,
  ClipboardCheckIcon,
  CloseIcon,
  RefreshIcon,
} from '../components/Icons';

const CATEGORIES = [
  'Coding Assignment',
  'Online Assessment',
  'System Design',
  'Resume Prep',
  'Interview Prep',
  'Other',
];

const PRIORITIES = ['High', 'Medium', 'Low'];
const STATUSES = ['Pending', 'In Progress', 'Submitted', 'Reviewed'];

const EMPTY_FORM = {
  title: '',
  applicationId: '',
  companyName: '',
  category: 'Coding Assignment',
  priority: 'Medium',
  status: 'Pending',
  dueDate: '',
  submissionLink: '',
  instructions: '',
  notes: '',
};

const getPriorityClass = (priority) => {
  if (priority === 'High') return 'badge-rejected';
  if (priority === 'Medium') return 'badge-interview';
  return 'badge-type-internship';
};

const getStatusClass = (status) => {
  if (status === 'Pending') return 'badge-applied';
  if (status === 'In Progress') return 'badge-shortlisted';
  if (status === 'Submitted') return 'badge-interview';
  return 'badge-selected';
};

const isOverdue = (dueDate, status) => {
  if (!dueDate || status === 'Submitted' || status === 'Reviewed') return false;
  const due = new Date(dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
};

const Assignments = ({ showToast }) => {
  const [assignments, setAssignments] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Add/Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // Delete Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [assignRes, appsRes] = await Promise.all([
        fetchAssignments({
          search: search.trim(),
          status: statusFilter,
          priority: priorityFilter,
          category: categoryFilter,
        }),
        fetchApplications({ sortBy: 'date_desc' }),
      ]);
      setAssignments(assignRes.data || []);
      setApplications(appsRes.data || []);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, categoryFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      applicationId: item.applicationId || '',
      companyName: item.companyName || '',
      category: item.category || 'Coding Assignment',
      priority: item.priority || 'Medium',
      status: item.status || 'Pending',
      dueDate: item.dueDate ? toInputDate(item.dueDate) : '',
      submissionLink: item.submissionLink || '',
      instructions: item.instructions || '',
      notes: item.notes || '',
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleApplicationLink = (event) => {
    const appId = event.target.value;
    const matched = applications.find((a) => a._id === appId);
    setFormData((prev) => ({
      ...prev,
      applicationId: appId,
      companyName: matched ? matched.companyName : prev.companyName,
    }));
  };

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) {
      errs.title = 'Title is required.';
    } else if (formData.title.trim().length < 3) {
      errs.title = 'Title must be at least 3 characters long.';
    }

    if (formData.submissionLink.trim()) {
      try {
        const parsed = new URL(formData.submissionLink.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          errs.submissionLink = 'URL must start with http:// or https://.';
        }
      } catch {
        errs.submissionLink = 'Enter a valid URL (e.g., https://github.com/...).';
      }
    }
    return errs;
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        companyName: formData.companyName.trim(),
        submissionLink: formData.submissionLink.trim(),
        instructions: formData.instructions.trim(),
        notes: formData.notes.trim(),
        applicationId: formData.applicationId || null,
        dueDate: formData.dueDate || null,
      };

      if (editingItem) {
        await updateAssignment(editingItem._id, payload);
        showToast('Assignment updated successfully.', 'success');
      } else {
        await createAssignment(payload);
        showToast('Assignment added successfully.', 'success');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      const normalized = extractApiError(err);
      if (normalized.fieldErrors) setFormErrors(normalized.fieldErrors);
      showToast(normalized.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickStatusChange = async (id, newStatus) => {
    try {
      const res = await updateAssignment(id, { status: newStatus });
      setAssignments((prev) =>
        prev.map((item) => (item._id === id ? res.data : item))
      );
      showToast(`Assignment marked as "${newStatus}".`, 'success');
    } catch (err) {
      showToast(extractApiError(err).message, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteAssignment(deleteTarget._id);
      setAssignments((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      showToast('Assignment deleted.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(extractApiError(err).message, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setCategoryFilter('All');
  };

  // Summary counts
  const pendingCount = assignments.filter((a) => a.status === 'Pending').length;
  const inProgressCount = assignments.filter((a) => a.status === 'In Progress').length;
  const completedCount = assignments.filter(
    (a) => a.status === 'Submitted' || a.status === 'Reviewed'
  ).length;
  const overdueCount = assignments.filter((a) => isOverdue(a.dueDate, a.status)).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            Assignments & Prep
            {!loading && <span className="count-pill">{assignments.length}</span>}
          </h1>
          <p className="page-subtitle">
            Track online assessments, take-home coding tasks, resume prep, and deadlines.
          </p>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <PlusIcon size={16} />
            Add Assignment
          </button>
        </div>
      </div>

      {/* Mini KPI Strip */}
      <section className="funnel-strip assignments-kpi-strip card" aria-label="Assignment summary">
        <div className="funnel-metric">
          <span className="funnel-metric-label">Pending</span>
          <span className="funnel-metric-value">{pendingCount}</span>
        </div>
        <div className="funnel-metric">
          <span className="funnel-metric-label">In Progress</span>
          <span className="funnel-metric-value" style={{ color: '#6d28d9' }}>
            {inProgressCount}
          </span>
        </div>
        <div className="funnel-metric">
          <span className="funnel-metric-label">Submitted / Reviewed</span>
          <span className="funnel-metric-value" style={{ color: '#059669' }}>
            {completedCount}
          </span>
        </div>
        <div className="funnel-metric">
          <span className="funnel-metric-label">Overdue</span>
          <span
            className="funnel-metric-value"
            style={{ color: overdueCount > 0 ? '#dc2626' : '#64748b' }}
          >
            {overdueCount}
          </span>
        </div>
      </section>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, padding: 16 }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <div className="search-input-wrap">
            <span className="search-input-icon">
              <SearchIcon size={16} />
            </span>
            <input
              type="search"
              className="form-control"
              placeholder="Search assignment or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="All">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
            <RefreshIcon size={15} />
            Reset
          </button>
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-error" role="alert">
          <div className="alert-content">
            <AlertCircleIcon size={18} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-secondary" onClick={loadData}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="card table-card">
          <TableSkeleton rows={4} />
        </div>
      ) : assignments.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon">
            <ClipboardCheckIcon size={24} />
          </div>
          <h3>No assignments found</h3>
          <p>
            Add coding assessments, online tests, or interview prep tasks — or run{' '}
            <code>npm run seed</code> inside <code>backend/</code> to load 6 sample assignments.
          </p>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <PlusIcon size={16} />
            Add Assignment
          </button>
        </div>
      ) : (
        <div className="app-cards-grid">
          {assignments.map((item) => {
            const overdue = isOverdue(item.dueDate, item.status);
            return (
              <article key={item._id} className="app-item-card">
                <div className="app-item-card-top">
                  <span className={`badge ${getPriorityClass(item.priority)}`}>
                    {item.priority} Priority
                  </span>
                  <span className={`badge ${getStatusClass(item.status)}`}>
                    {item.status}
                  </span>
                </div>

                <div>
                  <h3 className="app-item-role" style={{ marginBottom: 4 }}>
                    {item.title}
                  </h3>
                  <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                    {item.companyName ? `${item.companyName} · ` : ''}
                    {item.category}
                  </div>
                </div>

                {item.instructions && (
                  <p className="app-item-notes">{item.instructions}</p>
                )}

                <div className="app-item-meta">
                  <span
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: overdue ? 700 : 500,
                      color: overdue ? '#dc2626' : '#64748b',
                    }}
                  >
                    {item.dueDate
                      ? `${overdue ? 'Overdue · ' : 'Due '}${formatDate(item.dueDate)}`
                      : 'No due date'}
                  </span>
                  {item.submissionLink && (
                    <a
                      href={item.submissionLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-link"
                      style={{ fontSize: '0.82rem' }}
                    >
                      Open Link
                      <ExternalLinkIcon size={12} />
                    </a>
                  )}
                </div>

                <div className="app-item-footer">
                  <select
                    aria-label={`Update status for ${item.title}`}
                    className="inline-status-select"
                    value={item.status}
                    onChange={(e) => handleQuickStatusChange(item._id, e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <div className="actions-group">
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => openEditModal(item)}
                      title="Edit assignment"
                    >
                      <EditIcon size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon danger"
                      onClick={() => setDeleteTarget(item)}
                      title="Delete assignment"
                    >
                      <TrashIcon size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Assignment Modal */}
      {modalOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSaving) setModalOpen(false);
          }}
        >
          <div className="modal-card modal-wide">
            <div className="card-header" style={{ marginBottom: 18 }}>
              <h2 className="modal-title" style={{ marginBottom: 0 }}>
                {editingItem ? 'Edit Assignment' : 'Add New Assignment'}
              </h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} noValidate>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label htmlFor="assign-title" className="form-label">
                    Assignment Title<span className="required-star">*</span>
                  </label>
                  <input
                    id="assign-title"
                    type="text"
                    className={`form-control ${formErrors.title ? 'is-invalid' : ''}`}
                    placeholder="e.g., Build REST API Take-Home Task"
                    value={formData.title}
                    onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                  />
                  {formErrors.title && <span className="field-error">{formErrors.title}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="assign-app" className="form-label">
                    Linked Application
                  </label>
                  <select
                    id="assign-app"
                    className="form-control"
                    value={formData.applicationId}
                    onChange={handleApplicationLink}
                  >
                    <option value="">None (General prep)</option>
                    {applications.map((app) => (
                      <option key={app._id} value={app._id}>
                        {app.companyName} — {app.jobRole}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="assign-company" className="form-label">
                    Company Name
                  </label>
                  <input
                    id="assign-company"
                    type="text"
                    className="form-control"
                    placeholder="e.g., Zomato"
                    value={formData.companyName}
                    onChange={(e) => setFormData((p) => ({ ...p, companyName: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="assign-category" className="form-label">
                    Category
                  </label>
                  <select
                    id="assign-category"
                    className="form-control"
                    value={formData.category}
                    onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="assign-priority" className="form-label">
                    Priority
                  </label>
                  <select
                    id="assign-priority"
                    className="form-control"
                    value={formData.priority}
                    onChange={(e) => setFormData((p) => ({ ...p, priority: e.target.value }))}
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="assign-status" className="form-label">
                    Status
                  </label>
                  <select
                    id="assign-status"
                    className="form-control"
                    value={formData.status}
                    onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="assign-due" className="form-label">
                    Due Date
                  </label>
                  <input
                    id="assign-due"
                    type="date"
                    className="form-control"
                    value={formData.dueDate}
                    onChange={(e) => setFormData((p) => ({ ...p, dueDate: e.target.value }))}
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="assign-link" className="form-label">
                    Submission / Test Link
                  </label>
                  <input
                    id="assign-link"
                    type="url"
                    className={`form-control ${formErrors.submissionLink ? 'is-invalid' : ''}`}
                    placeholder="https://github.com/..."
                    value={formData.submissionLink}
                    onChange={(e) => setFormData((p) => ({ ...p, submissionLink: e.target.value }))}
                  />
                  {formErrors.submissionLink && (
                    <span className="field-error">{formErrors.submissionLink}</span>
                  )}
                </div>

                <div className="form-group full-width">
                  <label htmlFor="assign-instructions" className="form-label">
                    Instructions / Task Details
                  </label>
                  <textarea
                    id="assign-instructions"
                    className="form-control"
                    rows={3}
                    placeholder="Key requirements, topics to revise, or deliverables..."
                    value={formData.instructions}
                    onChange={(e) => setFormData((p) => ({ ...p, instructions: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                  disabled={isSaving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  {isSaving ? 'Saving...' : editingItem ? 'Save Changes' : 'Add Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Assignment?"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.`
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

export default Assignments;
