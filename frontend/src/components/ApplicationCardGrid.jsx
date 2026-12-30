import { Link } from 'react-router-dom';
import { APPLICATION_STATUSES, formatDate } from '../utils/constants';
import { JobTypeBadge } from './StatusBadge';
import {
  EyeIcon,
  EditIcon,
  TrashIcon,
  ExternalLinkIcon,
  BriefcaseIcon,
  PlusIcon,
} from './Icons';

const ApplicationCardGrid = ({
  applications = [],
  onDelete,
  onQuickStatusChange,
  emptyTitle = 'No applications found',
  emptyDescription = 'Start tracking your job hunt by adding your first application.',
}) => {
  if (!applications.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <BriefcaseIcon size={24} />
        </div>
        <h3>{emptyTitle}</h3>
        <p>{emptyDescription}</p>
        <Link to="/applications/new" className="btn btn-primary">
          <PlusIcon size={16} />
          Add Application
        </Link>
      </div>
    );
  }

  return (
    <div className="app-cards-grid">
      {applications.map((app) => {
        const initial = (app.companyName || '?').charAt(0).toUpperCase();
        return (
          <article key={app._id} className="app-item-card">
            <div className="app-item-card-top">
              <div className="company-cell" style={{ minWidth: 0 }}>
                <span className="company-avatar" aria-hidden="true">
                  {initial}
                </span>
                <div style={{ minWidth: 0 }}>
                  <Link
                    to={`/applications/${app._id}`}
                    className="company-name truncate"
                    style={{ display: 'block' }}
                  >
                    {app.companyName}
                  </Link>
                  <div className="company-location truncate">
                    {app.location || 'Location not specified'}
                  </div>
                </div>
              </div>
              <JobTypeBadge jobType={app.jobType} />
            </div>

            <Link to={`/applications/${app._id}`} className="app-item-role">
              {app.jobRole}
            </Link>

            {app.notes && (
              <p className="app-item-notes">{app.notes}</p>
            )}

            <div className="app-item-meta">
              <span className="text-muted" style={{ fontSize: '0.82rem' }}>
                Applied {formatDate(app.applicationDate)}
              </span>
              {app.applicationLink && (
                <a
                  href={app.applicationLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-link"
                  style={{ fontSize: '0.82rem' }}
                >
                  Posting
                  <ExternalLinkIcon size={12} />
                </a>
              )}
            </div>

            <div className="app-item-footer">
              <select
                aria-label={`Update status for ${app.companyName}`}
                className="inline-status-select"
                value={app.status}
                onChange={(e) => onQuickStatusChange(app._id, e.target.value)}
              >
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <div className="actions-group">
                <Link
                  to={`/applications/${app._id}`}
                  className="btn-icon"
                  title="View details"
                  aria-label={`View ${app.companyName}`}
                >
                  <EyeIcon size={15} />
                </Link>
                <Link
                  to={`/applications/${app._id}/edit`}
                  className="btn-icon"
                  title="Edit application"
                  aria-label={`Edit ${app.companyName}`}
                >
                  <EditIcon size={15} />
                </Link>
                <button
                  type="button"
                  className="btn-icon danger"
                  onClick={() => onDelete(app)}
                  title="Delete application"
                  aria-label={`Delete ${app.companyName}`}
                >
                  <TrashIcon size={15} />
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default ApplicationCardGrid;
