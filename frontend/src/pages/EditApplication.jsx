import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  fetchApplicationById,
  updateApplication,
  extractApiError,
} from '../services/api';
import ApplicationForm from '../components/ApplicationForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { ArrowLeftIcon, AlertCircleIcon } from '../components/Icons';

const EditApplication = ({ showToast }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState(null);

  useEffect(() => {
    let active = true;

    const loadApplication = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const response = await fetchApplicationById(id);
        if (active) setApplication(response.data);
      } catch (err) {
        if (active) setLoadError(extractApiError(err).message);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadApplication();
    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    setIsSubmitting(true);
    setServerError('');
    setServerFieldErrors(null);
    try {
      await updateApplication(id, payload);
      showToast(`Updated application for ${payload.companyName}!`, 'success');
      navigate(`/applications/${id}`);
    } catch (err) {
      const normalized = extractApiError(err);
      setServerError(normalized.message);
      setServerFieldErrors(normalized.fieldErrors);
      showToast(normalized.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <LoadingSpinner message="Loading application details..." />
      </div>
    );
  }

  return (
    <div className="page-container" style={{ maxWidth: 920 }}>
      <div className="page-header">
        <div>
          <Link
            to="/applications"
            className="btn-link"
            style={{ marginBottom: 8, display: 'inline-flex' }}
          >
            <ArrowLeftIcon size={15} />
            Back to Applications
          </Link>
          <h1 className="page-title">Edit Application</h1>
          <p className="page-subtitle">
            {application
              ? `Update details for ${application.companyName} — ${application.jobRole}`
              : 'Modify saved job application details.'}
          </p>
        </div>
      </div>

      {loadError ? (
        <div className="card">
          <div className="alert-banner alert-error" role="alert" style={{ marginBottom: 16 }}>
            <div className="alert-content">
              <AlertCircleIcon size={18} />
              <span>{loadError}</span>
            </div>
          </div>
          <Link to="/applications" className="btn btn-secondary">
            Return to Applications
          </Link>
        </div>
      ) : (
        <ApplicationForm
          initialValues={application}
          onSubmit={handleUpdate}
          onCancel={() => navigate(`/applications/${id}`)}
          submitLabel="Save Changes"
          isSubmitting={isSubmitting}
          serverError={serverError}
          serverFieldErrors={serverFieldErrors}
        />
      )}
    </div>
  );
};

export default EditApplication;
