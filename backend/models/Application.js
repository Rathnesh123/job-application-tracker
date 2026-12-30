const mongoose = require('mongoose');

const JOB_TYPES = ['Internship', 'Full-time'];

const APPLICATION_STATUSES = [
  'Applied',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

/**
 * Validates that an optional URL string is either empty or uses http/https.
 */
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
 * Mongoose Schema for a Job / Internship Application.
 * timestamps: true automatically manages `createdAt` and `updatedAt`.
 */
const applicationSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required.'],
      trim: true,
      minlength: [2, 'Company name must be at least 2 characters long.'],
      maxlength: [100, 'Company name cannot exceed 100 characters.'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required.'],
      trim: true,
      minlength: [2, 'Job role must be at least 2 characters long.'],
      maxlength: [100, 'Job role cannot exceed 100 characters.'],
    },
    jobType: {
      type: String,
      required: [true, 'Job type is required.'],
      enum: {
        values: JOB_TYPES,
        message: `Job type must be one of: ${JOB_TYPES.join(', ')}.`,
      },
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Location cannot exceed 100 characters.'],
    },
    applicationDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      required: [true, 'Application status is required.'],
      enum: {
        values: APPLICATION_STATUSES,
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`,
      },
      default: 'Applied',
    },
    jobDescription: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Job description cannot exceed 2000 characters.'],
    },
    applicationLink: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: isValidOptionalUrl,
        message: 'Application link must be a valid URL starting with http:// or https://.',
      },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Notes cannot exceed 1000 characters.'],
    },
    atsScore: {
      type: Number,
      min: [0, 'ATS score must be between 0 and 100.'],
      max: [100, 'ATS score must be between 0 and 100.'],
      default: null,
    },
  },
  {
    timestamps: true, // Automatically creates and maintains createdAt & updatedAt
    versionKey: false, // Removes internal __v field from returned JSON documents
  }
);

// Indexes improve performance for search, status filtering, and date sorting
applicationSchema.index({ companyName: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ jobType: 1 });
applicationSchema.index({ applicationDate: -1 });

const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;
module.exports.JOB_TYPES = JOB_TYPES;
module.exports.APPLICATION_STATUSES = APPLICATION_STATUSES;
