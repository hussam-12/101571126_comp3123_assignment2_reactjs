const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { handleProfileUpload } = require("../middleware/uploadMiddleware");
const {
  createEmployeeValidation,
  updateEmployeeValidation,
  employeeIdParamValidation,
  employeeIdQueryValidation,
  searchEmployeeValidation,
} = require("../validators/employeeValidator");
const {
  getAllEmployees,
  searchEmployees,
  createEmployee,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
} = require("../controllers/employeeController");

router.use(protect);
router.get("/employees/search", searchEmployeeValidation, searchEmployees);
router.get("/employees", getAllEmployees);
router.post("/employees", handleProfileUpload, createEmployeeValidation, createEmployee);
router.get("/employees/:eid", employeeIdParamValidation, getEmployeeById);
router.put("/employees/:eid", handleProfileUpload, updateEmployeeValidation, updateEmployee);
router.delete("/employees", employeeIdQueryValidation, deleteEmployee);

module.exports = router;
