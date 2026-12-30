const mongoose = require('mongoose');

const ASSIGNMENT_CATEGORIES = [
  'Coding Assignment',
  'Online Assessment',
  'System Design',
  'Resume Prep',
  'Interview Prep',
  'Other',
];

const ASSIGNMENT_PRIORITIES = ['High', 'Medium', 'Low'];

const ASSIGNMENT_STATUSES = ['Pending', 'In Progress', 'Submitted', 'Reviewed'];

const isValidOptionalUrl = (value) => {
  if (!value || value.trim() === '') return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Mongoose Schema for job-related assignments, OAs, and prep tasks.
 * Can optionally reference an Application document via `applicationId`.
 */
const assignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Assignment title is required.'],
      trim: true,
      minlength: [3, 'Assignment title must be at least 3 characters long.'],
      maxlength: [140, 'Assignment title cannot exceed 140 characters.'],
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      default: null,
    },
    companyName: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Company name cannot exceed 100 characters.'],
    },
    category: {
      type: String,
      required: true,
      enum: {
        values: ASSIGNMENT_CATEGORIES,
        message: `Category must be one of: ${ASSIGNMENT_CATEGORIES.join(', ')}.`,
      },
      default: 'Coding Assignment',
    },
    priority: {
      type: String,
      required: true,
      enum: {
        values: ASSIGNMENT_PRIORITIES,
        message: `Priority must be one of: ${ASSIGNMENT_PRIORITIES.join(', ')}.`,
      },
      default: 'Medium',
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ASSIGNMENT_STATUSES,
        message: `Status must be one of: ${ASSIGNMENT_STATUSES.join(', ')}.`,
      },
      default: 'Pending',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    submissionLink: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: isValidOptionalUrl,
        message: 'Submission link must start with http:// or https://.',
      },
    },
    instructions: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Instructions cannot exceed 2000 characters.'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Notes cannot exceed 1000 characters.'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

assignmentSchema.index({ status: 1 });
assignmentSchema.index({ priority: 1 });
assignmentSchema.index({ dueDate: 1 });

const Assignment = mongoose.model('Assignment', assignmentSchema);

module.exports = Assignment;
module.exports.ASSIGNMENT_CATEGORIES = ASSIGNMENT_CATEGORIES;
module.exports.ASSIGNMENT_PRIORITIES = ASSIGNMENT_PRIORITIES;
module.exports.ASSIGNMENT_STATUSES = ASSIGNMENT_STATUSES;
