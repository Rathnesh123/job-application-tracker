const mongoose = require('mongoose');

/**
 * Middleware for unknown API routes (404 Not Found).
 */
const notFoundHandler = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Middleware to fail gracefully if MongoDB is disconnected during a request.
 */
const ensureDatabaseConnected = (req, res, next) => {
  // 1 === connected
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Database is currently unavailable. Please verify MongoDB is running and try again.',
    });
  }
  return next();
};

/**
 * Centralized Express error-handling middleware.
 * Express recognizes an error handler because it accepts 4 parameters (err, req, res, next).
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = undefined;

  // Handle malformed JSON request bodies (e.g., broken syntax from Postman/curl)
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON format in request body.';
  }

  // Handle invalid MongoDB ObjectId errors thrown by Mongoose
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = `Invalid application ID format: "${err.value}".`;
  }

  // Handle Mongoose schema validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed. Please check your input values.';
    errors = {};
    Object.keys(err.errors).forEach((field) => {
      errors[field] = err.errors[field].message;
    });
  }

  // Handle MongoDB connectivity/network failures
  if (
    err.name === 'MongoNetworkError' ||
    err.name === 'MongooseServerSelectionError' ||
    err.name === 'MongoServerSelectionError'
  ) {
    statusCode = 503;
    message = 'Unable to connect to the database. Please ensure MongoDB is running.';
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(`[ERROR] ${statusCode} - ${message}`);
    if (statusCode === 500 && err.stack) {
      console.error(err.stack);
    }
  }

  const responsePayload = {
    success: false,
    message,
  };

  if (errors) {
    responsePayload.errors = errors;
  }

  // Expose stack trace only during local development
  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    responsePayload.stack = err.stack;
  }

  res.status(statusCode).json(responsePayload);
};

module.exports = {
  notFoundHandler,
  ensureDatabaseConnected,
  errorHandler,
};
