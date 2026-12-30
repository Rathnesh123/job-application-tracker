const express = require('express');
const router = express.Router();

const {
  getAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment,
} = require('../controllers/assignmentController');
const { validateObjectId } = require('../middleware/validateApplication');
const { validateAssignmentPayload } = require('../middleware/validateAssignment');
const { ensureDatabaseConnected } = require('../middleware/errorMiddleware');

router
  .route('/')
  .get(ensureDatabaseConnected, getAssignments)
  .post(validateAssignmentPayload(false), ensureDatabaseConnected, createAssignment);

router
  .route('/:id')
  .get(validateObjectId, ensureDatabaseConnected, getAssignmentById)
  .put(validateObjectId, validateAssignmentPayload(true), ensureDatabaseConnected, updateAssignment)
  .delete(validateObjectId, ensureDatabaseConnected, deleteAssignment);

module.exports = router;
