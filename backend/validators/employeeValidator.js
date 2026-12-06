const { body, param, query, validationResult } = require('express-validator');
const logger = require('../utils/logger');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn(`Validation failed on ${req.method} ${req.originalUrl}: ${JSON.stringify(errors.array())}`);
    return res.status(400).json({
      status: false,
      message: 'Validation failed',
      errors: errors.array().map((err) => ({ field: err.path, message: err.msg })),
    });
  }
  next();
};

const createEmployeeValidation = [
  body('first_name')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ max: 100 })
    .withMessage('First name cannot exceed 100 characters'),
  body('last_name')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ max: 100 })
    .withMessage('Last name cannot exceed 100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('position')
    .trim()
    .notEmpty()
    .withMessage('Position is required')
    .isLength({ max: 100 })
    .withMessage('Position cannot exceed 100 characters'),
  body('salary')
    .notEmpty()
    .withMessage('Salary is required')
    .isFloat({ gt: 0 })
    .withMessage('Salary must be a positive number greater than 0'),
  body('date_of_joining')
    .notEmpty()
    .withMessage('Date of joining is required')
    .isISO8601()
    .withMessage('Date of joining must be a valid date (YYYY-MM-DD)'),
  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required')
    .isLength({ max: 100 })
    .withMessage('Department cannot exceed 100 characters'),
  handleValidationErrors,
];

const updateEmployeeValidation = [
  param('eid').isMongoId().withMessage('Invalid employee ID format'),
  body('first_name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('First name cannot be empty')
    .isLength({ max: 100 })
    .withMessage('First name cannot exceed 100 characters'),
  body('last_name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Last name cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Last name cannot exceed 100 characters'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('position')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Position cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Position cannot exceed 100 characters'),
  body('salary')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('Salary must be a positive number greater than 0'),
  body('date_of_joining')
    .optional()
    .isISO8601()
    .withMessage('Date of joining must be a valid date (YYYY-MM-DD)'),
  body('department')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Department cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Department cannot exceed 100 characters'),
  handleValidationErrors,
];

const employeeIdParamValidation = [
  param('eid').isMongoId().withMessage('Invalid employee ID format'),
  handleValidationErrors,
];

const employeeIdQueryValidation = [
  query('eid')
    .notEmpty()
    .withMessage('Employee ID query parameter (eid) is required')
    .isMongoId()
    .withMessage('Invalid employee ID format'),
  handleValidationErrors,
];

module.exports = {
  createEmployeeValidation,
  updateEmployeeValidation,
  employeeIdParamValidation,
  employeeIdQueryValidation,
};
