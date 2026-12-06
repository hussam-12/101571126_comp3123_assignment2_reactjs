const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
};

const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username }],
    });

    if (existingUser) {
      const conflictField =
        existingUser.email === email.toLowerCase() ? 'Email' : 'Username';
      logger.warn(`Signup conflict: ${conflictField} already in use`);
      return res.status(409).json({
        status: false,
        message: `${conflictField} is already registered.`,
      });
    }

    const user = await User.create({
      username,
      email,
      password,
    });

    logger.info(`New user registered: ${user.username} (${user._id})`);

    return res.status(201).json({
      message: 'User created successfully.',
      user_id: user._id,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const query = email ? { email: email.toLowerCase() } : { username };
    const user = await User.findOne(query);

    if (!user) {
      logger.warn(`Failed login attempt for identifier: ${email || username}`);
      return res.status(401).json({
        status: false,
        message: 'Invalid Username and password',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      logger.warn(`Failed login attempt (wrong password) for user: ${user.username}`);
      return res.status(401).json({
        status: false,
        message: 'Invalid Username and password',
      });
    }

    const token = generateToken(user._id);
    logger.info(`User logged in successfully: ${user.username} (${user._id})`);

    return res.status(200).json({
      message: 'Login successful.',
      jwt_token: token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login };
