import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  fetchApplicationById,
  deleteApplication,
  extractApiError,
} from '../services/api';
import { formatDate } from '../utils/constants';
import { StatusBadge, JobTypeBadge } from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  ArrowLeftIcon,
  EditIcon,
  TrashIcon,
  ExternalLinkIcon,
  AlertCircleIcon,
  PrinterIcon,
  SparklesIcon,
} from '../components/Icons';

const ApplicationDetails = ({ showToast }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    const loadDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetchApplicationById(id);
        if (active) setApplication(response.data);
      } catch (err) {
        if (active) setError(extractApiError(err).message);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDetails();
    return () => {
      active = false;
    };
  }, [id]);

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteApplication(id);
      showToast(
        `Deleted application for ${application.companyName}.`,
        'success'
      );
      navigate('/applications');
    } catch (err) {
      showToast(extractApiError(err).message, 'error');
      setShowDeleteModal(false);
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <LoadingSpinner message="Loading application..." />
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="page-container" style={{ maxWidth: 820 }}>
        <div className="card">
          <div className="alert-banner alert-error" role="alert">
            <div className="alert-content">
              <AlertCircleIcon size={18} />
              <span>{error || 'Application not found.'}</span>
            </div>
          </div>
          <Link to="/applications" className="btn btn-secondary">
            <ArrowLeftIcon size={15} />
            Back to Applications
          </Link>
        </div>
      </div>
    );
  }

  const initial = (application.companyName || '?').charAt(0).toUpperCase();

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <Link
            to="/applications"
            className="btn-link"
            style={{ marginBottom: 10, display: 'inline-flex' }}
          >
            <ArrowLeftIcon size={15} />
            Back to Applications
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <span
              className="company-avatar"
              style={{ width: 48, height: 48, fontSize: '1.25rem' }}
              aria-hidden="true"
            >
              {initial}
            </span>
            <div>
              <h1 className="page-title">{application.companyName}</h1>
              <p className="page-subtitle" style={{ marginTop: 2 }}>
                {application.jobRole}
              </p>
            </div>
          </div>
        </div>

        <div className="page-header-actions no-print">
          <Link
            to={`/ats-analyzer?applicationId=${id}`}
            className="btn btn-secondary"
            title="Check how well your resume matches this job description"
          >
            <SparklesIcon size={15} />
            Check ATS Score
          </Link>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => window.print()}
            title="Print application summary"
          >
            <PrinterIcon size={15} />
            Print
          </button>
          {application.applicationLink && (
            <a
              href={application.applicationLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              Open Posting
              <ExternalLinkIcon size={14} />
            </a>
          )}
          <Link to={`/applications/${id}/edit`} className="btn btn-primary">
            <EditIcon size={15} />
            Edit
          </Link>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setShowDeleteModal(true)}
          >
            <TrashIcon size={15} />
            Delete
          </button>
        </div>
      </div>

      <div className="details-grid">
        {/* Main Content */}
        <div className="card">
          <div className="detail-section">
            <div className="detail-label">Job Description</div>
            <p className="detail-text">
              {application.jobDescription ||
                'No job description added yet. Click Edit to paste key responsibilities and skills.'}
            </p>
          </div>

          <div className="detail-section">
            <div className="detail-label">Personal Notes</div>
            <p className="detail-text">
              {application.notes ||
                'No notes added yet. Track recruiter contacts, interview rounds, or follow-up dates here.'}
            </p>
          </div>
        </div>

        {/* Metadata Sidebar */}
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: 16 }}>
            Application Summary
          </h2>
          <div className="meta-list">
            <div className="meta-item">
              <span className="detail-label">Status</span>
              <div>
                <StatusBadge status={application.status} />
              </div>
            </div>

            <div className="meta-item">
              <span className="detail-label">Job Type</span>
              <div>
                <JobTypeBadge jobType={application.jobType} />
              </div>
            </div>

            <div className="meta-item">
              <span className="detail-label">Location</span>
              <span>{application.location || 'Not specified'}</span>
            </div>

            <div className="meta-item">
              <span className="detail-label">Application Date</span>
              <span>{formatDate(application.applicationDate)}</span>
            </div>

            {application.atsScore !== null && application.atsScore !== undefined && (
              <div className="meta-item">
                <span className="detail-label">Saved ATS Score</span>
                <div>
                  <span
                    className={`badge ${
                      application.atsScore >= 80
                        ? 'badge-selected'
                        : application.atsScore >= 60
                        ? 'badge-interview'
                        : 'badge-rejected'
                    }`}
                  >
                    {application.atsScore} / 100
                  </span>
                </div>
              </div>
            )}

            <div className="meta-item">
              <span className="detail-label">Application Link</span>
              {application.applicationLink ? (
                <a
                  href={application.applicationLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-link"
                  style={{ wordBreak: 'break-all' }}
                >
                  {application.applicationLink}
                </a>
              ) : (
                <span className="text-muted">Not provided</span>
              )}
            </div>

            <div className="detail-section" style={{ marginTop: 6, paddingTop: 14 }}>
              <div className="meta-list" style={{ gap: 10 }}>
                <div className="meta-item">
                  <span className="detail-label">Created</span>
                  <span className="text-muted" style={{ fontSize: '0.86rem' }}>
                    {formatDate(application.createdAt)}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="detail-label">Last Updated</span>
                  <span className="text-muted" style={{ fontSize: '0.86rem' }}>
                    {formatDate(application.updatedAt)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Application?"
        message={`Are you sure you want to delete your ${application.jobRole} application at ${application.companyName}? This action cannot be undone.`}
        confirmLabel="Yes, Delete"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
};

export default ApplicationDetails;
