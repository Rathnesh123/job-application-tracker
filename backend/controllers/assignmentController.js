const Assignment = require('../models/Assignment');
const {
  ASSIGNMENT_CATEGORIES,
  ASSIGNMENT_PRIORITIES,
  ASSIGNMENT_STATUSES,
} = require('../models/Assignment');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pickAssignmentFields = (body) => {
  const allowedFields = [
    'title',
    'applicationId',
    'companyName',
    'category',
    'priority',
    'status',
    'dueDate',
    'submissionLink',
    'instructions',
    'notes',
  ];

  const payload = {};
  allowedFields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      if (field === 'dueDate') {
        payload[field] = body[field] ? new Date(body[field]) : null;
      } else if (field === 'applicationId') {
        payload[field] = body[field] || null;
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
 * @desc    Get all assignments (supports search, status, priority, category, applicationId)
 * @route   GET /api/assignments
 * @access  Public
 */
const getAssignments = async (req, res, next) => {
  try {
    const { search, status, priority, category, applicationId } = req.query;
    const filter = {};

    if (search && search.trim() !== '') {
      const escaped = escapeRegex(search.trim());
      filter.$or = [
        { title: { $regex: escaped, $options: 'i' } },
        { companyName: { $regex: escaped, $options: 'i' } },
      ];
    }

    if (status && status !== 'All' && ASSIGNMENT_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (priority && priority !== 'All' && ASSIGNMENT_PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }

    if (category && category !== 'All' && ASSIGNMENT_CATEGORIES.includes(category)) {
      filter.category = category;
    }

    if (applicationId) {
      filter.applicationId = applicationId;
    }

    const assignments = await Assignment.find(filter).sort({ dueDate: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: assignments.length,
      data: assignments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single assignment by ID
 * @route   GET /api/assignments/:id
 * @access  Public
 */
const getAssignmentById = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new assignment
 * @route   POST /api/assignments
 * @access  Public
 */
const createAssignment = async (req, res, next) => {
  try {
    const payload = pickAssignmentFields(req.body);
    const assignment = await Assignment.create(payload);

    res.status(201).json({
      success: true,
      message: 'Assignment added successfully.',
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing assignment by ID
 * @route   PUT /api/assignments/:id
 * @access  Public
 */
const updateAssignment = async (req, res, next) => {
  try {
    const payload = pickAssignmentFields(req.body);

    const updated = await Assignment.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Assignment updated successfully.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an assignment by ID
 * @route   DELETE /api/assignments/:id
 * @access  Public
 */
const deleteAssignment = async (req, res, next) => {
  try {
    const deleted = await Assignment.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Assignment deleted successfully.',
      data: deleted,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment,
};
