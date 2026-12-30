const mongoose = require('mongoose');
const {
  ASSIGNMENT_CATEGORIES,
  ASSIGNMENT_PRIORITIES,
  ASSIGNMENT_STATUSES,
} = require('../models/Assignment');

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Validates request body for creating/updating an assignment.
 */
const validateAssignmentPayload = (isUpdate = false) => {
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

    if (!isUpdate || hasOwn('title')) {
      const value = typeof body.title === 'string' ? body.title.trim() : '';
      if (!value) {
        errors.title = 'Assignment title is required.';
      } else if (value.length < 3) {
        errors.title = 'Assignment title must be at least 3 characters long.';
      } else if (value.length > 140) {
        errors.title = 'Assignment title cannot exceed 140 characters.';
      }
    }

    if (hasOwn('applicationId') && body.applicationId) {
      if (!mongoose.Types.ObjectId.isValid(body.applicationId)) {
        errors.applicationId = 'Invalid linked application ID.';
      }
    }

    if (hasOwn('category') && body.category && !ASSIGNMENT_CATEGORIES.includes(body.category)) {
      errors.category = `Category must be one of: ${ASSIGNMENT_CATEGORIES.join(', ')}.`;
    }

    if (hasOwn('priority') && body.priority && !ASSIGNMENT_PRIORITIES.includes(body.priority)) {
      errors.priority = `Priority must be one of: ${ASSIGNMENT_PRIORITIES.join(', ')}.`;
    }

    if (hasOwn('status') && body.status && !ASSIGNMENT_STATUSES.includes(body.status)) {
      errors.status = `Status must be one of: ${ASSIGNMENT_STATUSES.join(', ')}.`;
    }

    if (hasOwn('dueDate') && body.dueDate !== '' && body.dueDate !== null) {
      const parsedDate = new Date(body.dueDate);
      if (Number.isNaN(parsedDate.getTime())) {
        errors.dueDate = 'Please provide a valid due date.';
      }
    }

    if (hasOwn('submissionLink') && body.submissionLink) {
      if (
        typeof body.submissionLink !== 'string' ||
        (body.submissionLink.trim() !== '' && !isValidHttpUrl(body.submissionLink.trim()))
      ) {
        errors.submissionLink = 'Submission link must start with http:// or https://.';
      }
    }

    if (hasOwn('instructions') && typeof body.instructions === 'string' && body.instructions.length > 2000) {
      errors.instructions = 'Instructions cannot exceed 2000 characters.';
    }

    if (hasOwn('notes') && typeof body.notes === 'string' && body.notes.length > 1000) {
      errors.notes = 'Notes cannot exceed 1000 characters.';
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
  validateAssignmentPayload,
};
