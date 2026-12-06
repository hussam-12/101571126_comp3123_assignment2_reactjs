const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logger.warn(`Unauthorized request to ${req.method} ${req.originalUrl}: Missing or malformed Bearer token`);
      return res.status(401).json({
        status: false,
        message: 'Access denied. Authorization Bearer token is required.',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      logger.warn(`Unauthorized request to ${req.method} ${req.originalUrl}: User from token not found`);
      return res.status(401).json({
        status: false,
        message: 'Invalid token: user no longer exists.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    logger.warn(`JWT verification failed on ${req.method} ${req.originalUrl}: ${error.message}`);
    const message =
      error.name === 'TokenExpiredError'
        ? 'Token has expired. Please log in again.'
        : 'Invalid authentication token.';
    return res.status(401).json({
      status: false,
      message,
    });
  }
};

module.exports = { protect };
