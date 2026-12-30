const mongoose = require('mongoose');
const { JOB_TYPES, APPLICATION_STATUSES } = require('../models/Application');

/**
 * Helper to validate whether a string is a valid HTTP/HTTPS URL.
 */
const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Middleware: validates `:id` route parameter as a valid MongoDB ObjectId.
 * Returns HTTP 400 before hitting the database if the ID format is invalid.
 */
const validateObjectId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: `Invalid application ID format: "${id}".`,
    });
  }

  return next();
};

/**
 * Middleware: validates request body for creating/updating an application.
 * On PUT requests with partial payloads (e.g., quick status update), only
 * fields provided in req.body are validated. On POST requests, required
 * fields must be present.
 */
const validateApplicationPayload = (isUpdate = false) => {
  return (req, res, next) => {
    const errors = {};
    const body = req.body || {};

    if (typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        message: 'Request body must be a valid JSON object.',
      });
    }

    const hasOwn = (key) => Object.prototype.hasOwnProperty.call(body, key);

    // Company Name
    if (!isUpdate || hasOwn('companyName')) {
      const value = typeof body.companyName === 'string' ? body.companyName.trim() : '';
      if (!value) {
        errors.companyName = 'Company name is required.';
      } else if (value.length < 2) {
        errors.companyName = 'Company name must be at least 2 characters long.';
      } else if (value.length > 100) {
        errors.companyName = 'Company name cannot exceed 100 characters.';
      }
    }

    // Job Role
    if (!isUpdate || hasOwn('jobRole')) {
      const value = typeof body.jobRole === 'string' ? body.jobRole.trim() : '';
      if (!value) {
        errors.jobRole = 'Job role is required.';
      } else if (value.length < 2) {
        errors.jobRole = 'Job role must be at least 2 characters long.';
      } else if (value.length > 100) {
        errors.jobRole = 'Job role cannot exceed 100 characters.';
      }
    }

    // Job Type
    if (!isUpdate || hasOwn('jobType')) {
      if (!body.jobType) {
        errors.jobType = 'Job type is required.';
      } else if (!JOB_TYPES.includes(body.jobType)) {
        errors.jobType = `Job type must be one of: ${JOB_TYPES.join(', ')}.`;
      }
    }

    // Status
    if (!isUpdate || hasOwn('status')) {
      if (!body.status) {
        errors.status = 'Application status is required.';
      } else if (!APPLICATION_STATUSES.includes(body.status)) {
        errors.status = `Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`;
      }
    }

    // Location (optional)
    if (hasOwn('location') && body.location !== undefined && body.location !== null) {
      if (typeof body.location !== 'string') {
        errors.location = 'Location must be text.';
      } else if (body.location.trim().length > 100) {
        errors.location = 'Location cannot exceed 100 characters.';
      }
    }

    // Application Date (optional; defaults to current date on create)
    if (hasOwn('applicationDate') && body.applicationDate !== '' && body.applicationDate !== null) {
      const parsedDate = new Date(body.applicationDate);
      if (Number.isNaN(parsedDate.getTime())) {
        errors.applicationDate = 'Please provide a valid application date.';
      }
    }

    // Application Link (optional)
    if (hasOwn('applicationLink') && body.applicationLink) {
      if (typeof body.applicationLink !== 'string') {
        errors.applicationLink = 'Application link must be a URL string.';
      } else if (body.applicationLink.trim() !== '' && !isValidHttpUrl(body.applicationLink.trim())) {
        errors.applicationLink = 'Application link must start with http:// or https://.';
      }
    }

    // Job Description (optional)
    if (hasOwn('jobDescription') && typeof body.jobDescription === 'string') {
      if (body.jobDescription.trim().length > 2000) {
        errors.jobDescription = 'Job description cannot exceed 2000 characters.';
      }
    }

    // Notes (optional)
    if (hasOwn('notes') && typeof body.notes === 'string') {
      if (body.notes.trim().length > 1000) {
        errors.notes = 'Notes cannot exceed 1000 characters.';
      }
    }

    // ATS Score (optional, 0-100)
    if (hasOwn('atsScore') && body.atsScore !== null && body.atsScore !== '') {
      const score = Number(body.atsScore);
      if (Number.isNaN(score) || score < 0 || score > 100) {
        errors.atsScore = 'ATS score must be a number between 0 and 100.';
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check the highlighted fields.',
        errors,
      });
    }

    return next();
  };
};

module.exports = {
  validateObjectId,
  validateApplicationPayload,
};
