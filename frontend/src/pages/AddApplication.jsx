import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createApplication, extractApiError } from '../services/api';
import ApplicationForm from '../components/ApplicationForm';
import { ArrowLeftIcon } from '../components/Icons';

const AddApplication = ({ showToast }) => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState(null);

  const handleCreate = async (payload) => {
    setIsSubmitting(true);
    setServerError('');
    setServerFieldErrors(null);
    try {
      await createApplication(payload);
      showToast(`Added application for ${payload.companyName}!`, 'success');
      navigate('/applications');
    } catch (err) {
      const normalized = extractApiError(err);
      setServerError(normalized.message);
      setServerFieldErrors(normalized.fieldErrors);
      showToast(normalized.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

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
          <h1 className="page-title">Add New Application</h1>
          <p className="page-subtitle">
            Record company details, application status, links, and interview notes.
          </p>
        </div>
      </div>

      <ApplicationForm
        onSubmit={handleCreate}
        onCancel={() => navigate('/applications')}
        submitLabel="Add Application"
        isSubmitting={isSubmitting}
        serverError={serverError}
        serverFieldErrors={serverFieldErrors}
      />
    </div>
  );
};

export default AddApplication;
