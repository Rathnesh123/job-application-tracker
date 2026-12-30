const mongoose = require('mongoose');

/**
 * Establishes a connection to MongoDB using Mongoose.
 * Reads the connection string strictly from process.env.MONGODB_URI
 * so database credentials are never hardcoded in source code.
 */
const connectDB = async (uri = process.env.MONGODB_URI) => {
  if (!uri) {
    throw new Error(
      'MONGODB_URI is not defined. Please create backend/.env based on backend/.env.example.'
    );
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

// Optional connection lifecycle logs helpful during development & debugging
mongoose.connection.on('disconnected', () => {
  if (process.env.NODE_ENV !== 'test') {
    console.warn('MongoDB disconnected.');
  }
});

module.exports = connectDB;
