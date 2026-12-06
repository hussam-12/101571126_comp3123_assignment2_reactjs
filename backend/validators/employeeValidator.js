const { body, param, query, validationResult } = require("express-validator");
const { removeUploadedFile } = require("../middleware/uploadMiddleware");

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (req.file) removeUploadedFile("/uploads/" + req.file.filename);
    return res.status(400).json({
      status: false,
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const createEmployeeValidation = [
  body("first_name").trim().notEmpty().withMessage("First name is required"),
  body("last_name").trim().notEmpty().withMessage("Last name is required"),
  body("email").trim().isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("position").trim().notEmpty().withMessage("Position is required"),
  body("salary").notEmpty().withMessage("Salary is required").isFloat({ min: 0 }).withMessage("Salary must be a non-negative number"),
  body("date_of_joining").notEmpty().withMessage("Date of joining is required").isISO8601().withMessage("Date of joining must be a valid date (YYYY-MM-DD)"),
  body("department").trim().notEmpty().withMessage("Department is required"),
  handleValidationErrors,
];

const updateEmployeeValidation = [
  param("eid").isMongoId().withMessage("Invalid employee ID format"),
  body("first_name").optional().trim().notEmpty().withMessage("First name cannot be empty"),
  body("last_name").optional().trim().notEmpty().withMessage("Last name cannot be empty"),
  body("email").optional().trim().isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("position").optional().trim().notEmpty().withMessage("Position cannot be empty"),
  body("salary").optional().isFloat({ min: 0 }).withMessage("Salary must be a non-negative number"),
  body("date_of_joining").optional().isISO8601().withMessage("Invalid date format"),
  body("department").optional().trim().notEmpty().withMessage("Department cannot be empty"),
  handleValidationErrors,
];

const employeeIdParamValidation = [param("eid").isMongoId().withMessage("Invalid employee ID format"), handleValidationErrors];
const employeeIdQueryValidation = [query("eid").isMongoId().withMessage("Valid employee ID query parameter (eid) is required"), handleValidationErrors];
const searchEmployeeValidation = [
  query("department").optional().isString().trim().isLength({ max: 100 }).withMessage("Invalid department filter"),
  query("position").optional().isString().trim().isLength({ max: 100 }).withMessage("Invalid position filter"),
  handleValidationErrors,
];

module.exports = { createEmployeeValidation, updateEmployeeValidation, employeeIdParamValidation, employeeIdQueryValidation, searchEmployeeValidation };
