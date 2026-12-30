import { Link } from 'react-router-dom';
import { APPLICATION_STATUSES, formatDate } from '../utils/constants';
import { StatusBadge, JobTypeBadge } from './StatusBadge';
import {
  EyeIcon,
  EditIcon,
  TrashIcon,
  ExternalLinkIcon,
  BriefcaseIcon,
  PlusIcon,
} from './Icons';

const ApplicationTable = ({
  applications = [],
  onDelete,
  onQuickStatusChange,
  compact = false,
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
    <div className="table-responsive">
      <table className="data-table">
        <thead>
          <tr>
            <th>Company</th>
            <th>Role</th>
            <th>Type</th>
            <th>Applied Date</th>
            <th>Status</th>
            {!compact && <th>Link</th>}
            {onDelete && <th style={{ width: 130 }}>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => {
            const initial = (app.companyName || '?').charAt(0).toUpperCase();
            return (
              <tr key={app._id}>
                <td>
                  <div className="company-cell">
                    <span className="company-avatar" aria-hidden="true">
                      {initial}
                    </span>
                    <div>
                      <Link
                        to={`/applications/${app._id}`}
                        className="company-name"
                      >
                        {app.companyName}
                      </Link>
                      <div className="company-location">
                        {app.location || 'Location not specified'}
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <Link to={`/applications/${app._id}`}>{app.jobRole}</Link>
                </td>
                <td>
                  <JobTypeBadge jobType={app.jobType} />
                </td>
                <td className="text-muted">{formatDate(app.applicationDate)}</td>
                <td>
                  {onQuickStatusChange ? (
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
                  ) : (
                    <StatusBadge status={app.status} />
                  )}
                </td>
                {!compact && (
                  <td>
                    {app.applicationLink ? (
                      <a
                        href={app.applicationLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-link"
                        title="Open application link"
                      >
                        Open
                        <ExternalLinkIcon size={13} />
                      </a>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                )}
                {onDelete && (
                  <td>
                    <div className="actions-group">
                      <Link
                        to={`/applications/${app._id}`}
                        className="btn-icon"
                        title="View details"
                        aria-label={`View ${app.companyName} application`}
                      >
                        <EyeIcon size={15} />
                      </Link>
                      <Link
                        to={`/applications/${app._id}/edit`}
                        className="btn-icon"
                        title="Edit application"
                        aria-label={`Edit ${app.companyName} application`}
                      >
                        <EditIcon size={15} />
                      </Link>
                      <button
                        type="button"
                        className="btn-icon danger"
                        onClick={() => onDelete(app)}
                        title="Delete application"
                        aria-label={`Delete ${app.companyName} application`}
                      >
                        <TrashIcon size={15} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ApplicationTable;
