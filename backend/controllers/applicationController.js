const Application = require('../models/Application');
const { JOB_TYPES, APPLICATION_STATUSES } = require('../models/Application');

/**
 * Escapes special RegExp characters so user search strings like "C++" or "A.B"
 * are treated as literal text instead of regex syntax.
 */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Whitelists allowed fields from req.body to prevent unexpected field injection.
 */
const pickApplicationFields = (body) => {
  const allowedFields = [
    'companyName',
    'jobRole',
    'jobType',
    'location',
    'applicationDate',
    'status',
    'jobDescription',
    'applicationLink',
    'notes',
    'atsScore',
  ];

  const payload = {};
  allowedFields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      if (field === 'applicationDate') {
        payload[field] = body[field] ? new Date(body[field]) : new Date();
      } else if (typeof body[field] === 'string') {
        payload[field] = body[field].trim();
      } else {
        payload[field] = body[field];
      }
    }
  });

  return payload;
};

/**
 * @desc    Get all applications (supports search, status filter, jobType filter, date sort)
 * @route   GET /api/applications
 * @access  Public
 */
const getApplications = async (req, res, next) => {
  try {
    const { search, status, jobType, sortBy = 'date_desc', sort } = req.query;
    const filter = {};

    // Case-insensitive search by company name
    if (search && search.trim() !== '') {
      filter.companyName = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    // Filter by application status
    if (status && status !== 'All' && APPLICATION_STATUSES.includes(status)) {
      filter.status = status;
    }

    // Filter by job type (Internship / Full-time)
    if (jobType && jobType !== 'All' && JOB_TYPES.includes(jobType)) {
      filter.jobType = jobType;
    }

    // Determine sort direction by applicationDate
    const sortKey = sort || sortBy;
    const isAscending = sortKey === 'date_asc' || sortKey === 'asc' || sortKey === 'oldest';
    const sortOrder = isAscending
      ? { applicationDate: 1, createdAt: 1 }
      : { applicationDate: -1, createdAt: -1 };

    const applications = await Application.find(filter).sort(sortOrder);

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get aggregated dashboard statistics and recent applications
 * @route   GET /api/applications/stats
 * @access  Public
 */
const getApplicationStats = async (req, res, next) => {
  try {
    const [statusCounts, jobTypeCounts, recentApplications, monthlyRaw] = await Promise.all([
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Application.aggregate([{ $group: { _id: '$jobType', count: { $sum: 1 } } }]),
      Application.find().sort({ createdAt: -1 }).limit(5),
      Application.aggregate([
        {
          $match: {
            applicationDate: { $ne: null },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$applicationDate' },
              month: { $month: '$applicationDate' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 6 },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

    // Initialize every status with 0 so charts always render all categories cleanly
    const byStatus = {};
    APPLICATION_STATUSES.forEach((s) => {
      byStatus[s] = 0;
    });
    let total = 0;
    statusCounts.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(byStatus, item._id)) {
        byStatus[item._id] = item.count;
      }
      total += item.count;
    });

    const byJobType = {};
    JOB_TYPES.forEach((t) => {
      byJobType[t] = 0;
    });
    jobTypeCounts.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(byJobType, item._id)) {
        byJobType[item._id] = item.count;
      }
    });

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyTrend = monthlyRaw.map((item) => ({
      label: `${monthNames[item._id.month - 1]} ${String(item._id.year).slice(-2)}`,
      year: item._id.year,
      month: item._id.month,
      count: item.count,
    }));

    res.status(200).json({
      success: true,
      data: {
        total,
        applied: byStatus['Applied'],
        shortlisted: byStatus['Shortlisted'],
        interviewScheduled: byStatus['Interview Scheduled'],
        selected: byStatus['Selected'],
        rejected: byStatus['Rejected'],
        byStatus,
        byJobType,
        monthlyTrend,
        recentApplications,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single application by MongoDB ID
 * @route   GET /api/applications/:id
 * @access  Public
 */
const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new job application
 * @route   POST /api/applications
 * @access  Public
 */
const createApplication = async (req, res, next) => {
  try {
    const payload = pickApplicationFields(req.body);
    if (!payload.applicationDate) {
      payload.applicationDate = new Date();
    }

    const application = await Application.create(payload);

    res.status(201).json({
      success: true,
      message: 'Application added successfully.',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing application by ID
 * @route   PUT /api/applications/:id
 * @access  Public
 */
const updateApplication = async (req, res, next) => {
  try {
    const payload = pickApplicationFields(req.body);

    const updatedApplication = await Application.findByIdAndUpdate(
      req.params.id,
      payload,
      {
        new: true, // Return the updated document instead of the old one
        runValidators: true, // Re-run Mongoose schema validators on update
      }
    );

    if (!updatedApplication) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application updated successfully.',
      data: updatedApplication,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an application by ID
 * @route   DELETE /api/applications/:id
 * @access  Public
 */
const deleteApplication = async (req, res, next) => {
  try {
    const deletedApplication = await Application.findByIdAndDelete(req.params.id);

    if (!deletedApplication) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application deleted successfully.',
      data: deletedApplication,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApplications,
  getApplicationStats,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
};
