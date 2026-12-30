const express = require('express');
const router = express.Router();

const {
  getApplications,
  getApplicationStats,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
} = require('../controllers/applicationController');
const {
  validateObjectId,
  validateApplicationPayload,
} = require('../middleware/validateApplication');
const { ensureDatabaseConnected } = require('../middleware/errorMiddleware');

// IMPORTANT: Static routes like '/stats' must come BEFORE dynamic '/:id' routes
// so Express doesn't treat the word "stats" as a MongoDB ObjectId.
router.get('/stats', ensureDatabaseConnected, getApplicationStats);

// Collection routes
router
  .route('/')
  .get(ensureDatabaseConnected, getApplications)
  .post(validateApplicationPayload(false), ensureDatabaseConnected, createApplication);

// Individual resource routes
router
  .route('/:id')
  .get(validateObjectId, ensureDatabaseConnected, getApplicationById)
  .put(validateObjectId, validateApplicationPayload(true), ensureDatabaseConnected, updateApplication)
  .delete(validateObjectId, ensureDatabaseConnected, deleteApplication);

module.exports = router;
