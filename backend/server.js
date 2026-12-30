const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const applicationRoutes = require('./routes/applicationRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables from backend/.env
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Configure allowed CORS origins from environment variable (strip trailing slashes safely)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g., Postman, curl, automated tests)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const corsError = new Error(`CORS blocked for origin: ${origin}`);
      corsError.statusCode = 403;
      return callback(corsError);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse incoming JSON and URL-encoded payloads
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint (useful for monitoring & interview demos)
app.get('/api/health', (req, res) => {
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.status(200).json({
    success: true,
    status: 'ok',
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

// Ignore browser favicon requests to keep backend logs clean
app.get('/favicon.ico', (req, res) => res.status(204).end());

// Root route hint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Job Application Tracker API is running.',
    endpoints: {
      health: '/api/health',
      applications: '/api/applications',
      stats: '/api/applications/stats',
      assignments: '/api/assignments',
    },
  });
});

// Mount application & assignment REST routes
app.use('/api/applications', applicationRoutes);
app.use('/api/assignments', assignmentRoutes);

// 404 handler and centralized error handler (MUST be registered after all routes)
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Connects to MongoDB first, then starts the HTTP server.
 */
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Server startup aborted because MongoDB connection failed.');
    console.error('Check MONGODB_URI in backend/.env and ensure MongoDB is running.');
    process.exit(1);
  }
};

// Start server only when executed directly (`node server.js` or `nodemon server.js`).
// Exporting `app` allows automated tests to import it cleanly.
if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
