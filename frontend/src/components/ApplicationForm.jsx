import { useState, useEffect } from 'react';
import {
  JOB_TYPES,
  APPLICATION_STATUSES,
  toInputDate,
} from '../utils/constants';
import { AlertCircleIcon } from './Icons';

const DEFAULT_VALUES = {
  companyName: '',
  jobRole: '',
  jobType: 'Internship',
  location: '',
  applicationDate: toInputDate(new Date()),
  status: 'Applied',
  jobDescription: '',
  applicationLink: '',
  notes: '',
};

/**
 * Validates form fields on the client before submitting to the backend API.
 * Mirrors backend rules for instant user feedback.
 */
const validateForm = (values) => {
  const errors = {};

  if (!values.companyName.trim()) {
    errors.companyName = 'Company name is required.';
  } else if (values.companyName.trim().length < 2) {
    errors.companyName = 'Company name must be at least 2 characters long.';
  } else if (values.companyName.trim().length > 100) {
    errors.companyName = 'Company name cannot exceed 100 characters.';
  }

  if (!values.jobRole.trim()) {
    errors.jobRole = 'Job role is required.';
  } else if (values.jobRole.trim().length < 2) {
    errors.jobRole = 'Job role must be at least 2 characters long.';
  } else if (values.jobRole.trim().length > 100) {
    errors.jobRole = 'Job role cannot exceed 100 characters.';
  }

  if (!JOB_TYPES.includes(values.jobType)) {
    errors.jobType = 'Please select a valid job type.';
  }

  if (!APPLICATION_STATUSES.includes(values.status)) {
    errors.status = 'Please select a valid application status.';
  }

  if (values.location.trim().length > 100) {
    errors.location = 'Location cannot exceed 100 characters.';
  }

  if (values.applicationLink.trim()) {
    try {
      const parsed = new URL(values.applicationLink.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.applicationLink = 'URL must start with http:// or https://.';
      }
    } catch {
      errors.applicationLink =
        'Please enter a valid URL (e.g., https://careers.company.com).';
    }
  }

  if (values.jobDescription.length > 2000) {
    errors.jobDescription = 'Job description cannot exceed 2000 characters.';
  }

  if (values.notes.length > 1000) {
    errors.notes = 'Notes cannot exceed 1000 characters.';
  }

  return errors;
};

const ApplicationForm = ({
  initialValues = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save Application',
  isSubmitting = false,
  serverError = '',
  serverFieldErrors = null,
}) => {
  const [formData, setFormData] = useState(DEFAULT_VALUES);
  const [errors, setErrors] = useState({});

  // Populate form when editing an existing application
  useEffect(() => {
    if (initialValues) {
      setFormData({
        companyName: initialValues.companyName || '',
        jobRole: initialValues.jobRole || '',
        jobType: initialValues.jobType || 'Internship',
        location: initialValues.location || '',
        applicationDate: toInputDate(initialValues.applicationDate),
        status: initialValues.status || 'Applied',
        jobDescription: initialValues.jobDescription || '',
        applicationLink: initialValues.applicationLink || '',
        notes: initialValues.notes || '',
      });
    }
  }, [initialValues]);

  // Merge backend field validation errors into inline error state
  useEffect(() => {
    if (serverFieldErrors) {
      setErrors((prev) => ({ ...prev, ...serverFieldErrors }));
    }
  }, [serverFieldErrors]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear inline error as soon as the user corrects the field
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const cleanPayload = {
      ...formData,
      companyName: formData.companyName.trim(),
      jobRole: formData.jobRole.trim(),
      location: formData.location.trim(),
      applicationLink: formData.applicationLink.trim(),
      jobDescription: formData.jobDescription.trim(),
      notes: formData.notes.trim(),
    };

    await onSubmit(cleanPayload);
  };

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert-banner alert-error" role="alert">
          <div className="alert-content">
            <AlertCircleIcon size={18} />
            <span>{serverError}</span>
          </div>
        </div>
      )}

      <div className="form-grid">
        {/* Company Name */}
        <div className="form-group">
          <label htmlFor="companyName" className="form-label">
            Company Name<span className="required-star">*</span>
          </label>
          <input
            id="companyName"
            name="companyName"
            type="text"
            className={`form-control ${errors.companyName ? 'is-invalid' : ''}`}
            placeholder="e.g., Google, Microsoft, Razorpay"
            value={formData.companyName}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.companyName && (
            <span className="field-error">{errors.companyName}</span>
          )}
        </div>

        {/* Job Role */}
        <div className="form-group">
          <label htmlFor="jobRole" className="form-label">
            Job Role<span className="required-star">*</span>
          </label>
          <input
            id="jobRole"
            name="jobRole"
            type="text"
            className={`form-control ${errors.jobRole ? 'is-invalid' : ''}`}
            placeholder="e.g., Software Developer Intern"
            value={formData.jobRole}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.jobRole && <span className="field-error">{errors.jobRole}</span>}
        </div>

        {/* Job Type */}
        <div className="form-group">
          <label htmlFor="jobType" className="form-label">
            Job Type<span className="required-star">*</span>
          </label>
          <select
            id="jobType"
            name="jobType"
            className={`form-control ${errors.jobType ? 'is-invalid' : ''}`}
            value={formData.jobType}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.jobType && <span className="field-error">{errors.jobType}</span>}
        </div>

        {/* Application Status */}
        <div className="form-group">
          <label htmlFor="status" className="form-label">
            Application Status<span className="required-star">*</span>
          </label>
          <select
            id="status"
            name="status"
            className={`form-control ${errors.status ? 'is-invalid' : ''}`}
            value={formData.status}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {errors.status && <span className="field-error">{errors.status}</span>}
        </div>

        {/* Location */}
        <div className="form-group">
          <label htmlFor="location" className="form-label">
            Location
          </label>
          <input
            id="location"
            name="location"
            type="text"
            className={`form-control ${errors.location ? 'is-invalid' : ''}`}
            placeholder="e.g., Bengaluru, India or Remote"
            value={formData.location}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.location && <span className="field-error">{errors.location}</span>}
        </div>

        {/* Application Date */}
        <div className="form-group">
          <label htmlFor="applicationDate" className="form-label">
            Application Date
          </label>
          <input
            id="applicationDate"
            name="applicationDate"
            type="date"
            className={`form-control ${errors.applicationDate ? 'is-invalid' : ''}`}
            value={formData.applicationDate}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.applicationDate && (
            <span className="field-error">{errors.applicationDate}</span>
          )}
        </div>

        {/* Application Link */}
        <div className="form-group full-width">
          <label htmlFor="applicationLink" className="form-label">
            Application Link
          </label>
          <input
            id="applicationLink"
            name="applicationLink"
            type="url"
            className={`form-control ${errors.applicationLink ? 'is-invalid' : ''}`}
            placeholder="https://careers.company.com/job-posting"
            value={formData.applicationLink}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.applicationLink ? (
            <span className="field-error">{errors.applicationLink}</span>
          ) : (
            <span className="field-hint">
              Include http:// or https:// so you can open the posting in one click.
            </span>
          )}
        </div>

        {/* Job Description */}
        <div className="form-group full-width">
          <label htmlFor="jobDescription" className="form-label">
            Job Description
          </label>
          <textarea
            id="jobDescription"
            name="jobDescription"
            className={`form-control ${errors.jobDescription ? 'is-invalid' : ''}`}
            placeholder="Paste key responsibilities, required skills, or stipend/salary details..."
            value={formData.jobDescription}
            onChange={handleChange}
            disabled={isSubmitting}
            rows={4}
          />
          {errors.jobDescription ? (
            <span className="field-error">{errors.jobDescription}</span>
          ) : (
            <span className="field-hint">
              {formData.jobDescription.length} / 2000 characters
            </span>
          )}
        </div>

        {/* Notes */}
        <div className="form-group full-width">
          <label htmlFor="notes" className="form-label">
            Personal Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            className={`form-control ${errors.notes ? 'is-invalid' : ''}`}
            placeholder="Interview dates, recruiter contact, referral details, follow-up reminders..."
            value={formData.notes}
            onChange={handleChange}
            disabled={isSubmitting}
            rows={3}
          />
          {errors.notes ? (
            <span className="field-error">{errors.notes}</span>
          ) : (
            <span className="field-hint">{formData.notes.length} / 1000 characters</span>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default ApplicationForm;
