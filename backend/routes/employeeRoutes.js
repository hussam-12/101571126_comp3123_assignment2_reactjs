const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getAllEmployees,
  createEmployee,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
} = require('../controllers/employeeController');
const {
  createEmployeeValidation,
  updateEmployeeValidation,
  employeeIdParamValidation,
  employeeIdQueryValidation,
} = require('../validators/employeeValidator');

router.use(protect);

router.get('/employees', getAllEmployees);
router.post('/employees', createEmployeeValidation, createEmployee);
router.get('/employees/:eid', employeeIdParamValidation, getEmployeeById);
router.put('/employees/:eid', updateEmployeeValidation, updateEmployee);
router.delete('/employees', employeeIdQueryValidation, deleteEmployee);

module.exports = router;
