require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const logger = require('./utils/logger');
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Connect to MongoDB (comp3123_assignment1)
connectDB();

// Security HTTP headers
app.use(helmet());

// Body parser
app.use(express.json({ limit: '10kb' }));

// HTTP request logging via Morgan -> Winston (excludes request bodies/headers)
app.use(
  morgan(':method :url :status :res[content-length] - :response-time ms', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  })
);

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn(`Rate limit exceeded (general API) from IP ${req.ip} on ${req.originalUrl}`);
    res.status(429).json({
      status: false,
      message: 'Too many requests from this IP. Please try again after 15 minutes.',
    });
  },
});

// Strict rate limiter for authentication endpoints (signup & login)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn(`Auth rate limit exceeded from IP ${req.ip} on ${req.originalUrl}`);
    res.status(429).json({
      status: false,
      message: 'Too many authentication attempts. Please try again after 15 minutes.',
    });
  },
});

// Health-check endpoint
app.get('/health', (req, res) => {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const dbStatus = dbStates[mongoose.connection.readyState] || 'unknown';

  res.status(200).json({
    status: 'OK',
    message: 'COMP 3123 Assignment 1 API is operational',
    timestamp: new Date().toISOString(),
    uptime_seconds: Math.floor(process.uptime()),
    database: {
      name: mongoose.connection.name || 'comp3123_assignment1',
      status: dbStatus,
    },
  });
});

// Mount API routes
app.use('/api/v1/user', authLimiter, userRoutes);
app.use('/api/v1/emp', apiLimiter, employeeRoutes);

// 404 & Centralized Error Handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
