const Employee = require("../models/Employee");
const logger = require("../utils/logger");
const { removeUploadedFile } = require("../middleware/uploadMiddleware");

const escapeRegex = (str) => str.replace(/[.*+?^$|()[\]\\]/g, "\\$&");

const formatEmployee = (emp) => ({
  employee_id: emp._id,
  first_name: emp.first_name,
  last_name: emp.last_name,
  email: emp.email,
  position: emp.position,
  salary: emp.salary,
  date_of_joining: emp.date_of_joining,
  department: emp.department,
  profile_picture: emp.profile_picture || "",
  created_at: emp.created_at,
  updated_at: emp.updated_at,
});

exports.getAllEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find({ user: req.user._id }).sort({ created_at: -1 });
    return res.status(200).json(employees.map(formatEmployee));
  } catch (err) { next(err); }
};

exports.searchEmployees = async (req, res, next) => {
  try {
    const { department, position } = req.query;
    const filter = { user: req.user._id };
    if (department && department.trim() !== "") filter.department = { $regex: escapeRegex(department.trim()), $options: "i" };
    if (position && position.trim() !== "") filter.position = { $regex: escapeRegex(position.trim()), $options: "i" };
    const employees = await Employee.find(filter).sort({ created_at: -1 });
    logger.info("Employee search by user " + req.user._id + ": " + employees.length + " match(es)");
    return res.status(200).json(employees.map(formatEmployee));
  } catch (err) { next(err); }
};

exports.createEmployee = async (req, res, next) => {
  try {
    const { first_name, last_name, email, position, salary, date_of_joining, department } = req.body;
    const profile_picture = req.file ? "/uploads/" + req.file.filename : "";
    const employee = await Employee.create({
      user: req.user._id, first_name, last_name, email, position,
      salary: Number(salary), date_of_joining, department, profile_picture,
    });
    logger.info("Employee created (" + employee._id + ") by user " + req.user._id);
    return res.status(201).json({ message: "Employee created successfully.", employee_id: employee._id, employee: formatEmployee(employee) });
  } catch (err) {
    if (req.file) removeUploadedFile("/uploads/" + req.file.filename);
    next(err);
  }
};

exports.getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.eid);
    if (!employee) return res.status(404).json({ status: false, message: "Employee not found." });
    if (employee.user.toString() !== req.user._id.toString()) {
      logger.warn("Unauthorized read attempt on employee " + req.params.eid + " by user " + req.user._id);
      return res.status(403).json({ status: false, message: "Access denied. You do not own this employee record." });
    }
    return res.status(200).json(formatEmployee(employee));
  } catch (err) { next(err); }
};

exports.updateEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.eid);
    if (!employee) {
      if (req.file) removeUploadedFile("/uploads/" + req.file.filename);
      return res.status(404).json({ status: false, message: "Employee not found." });
    }
    if (employee.user.toString() !== req.user._id.toString()) {
      if (req.file) removeUploadedFile("/uploads/" + req.file.filename);
      logger.warn("Unauthorized update attempt on employee " + req.params.eid + " by user " + req.user._id);
      return res.status(403).json({ status: false, message: "Access denied. You do not own this employee record." });
    }
    ["first_name", "last_name", "email", "position", "salary", "date_of_joining", "department"].forEach((field) => {
      if (req.body[field] !== undefined) employee[field] = field === "salary" ? Number(req.body[field]) : req.body[field];
    });
    if (req.file) {
      const oldPicture = employee.profile_picture;
      employee.profile_picture = "/uploads/" + req.file.filename;
      if (oldPicture) removeUploadedFile(oldPicture);
    }
    await employee.save();
    logger.info("Employee updated (" + employee._id + ") by user " + req.user._id);
    return res.status(200).json({ message: "Employee details updated successfully.", employee: formatEmployee(employee) });
  } catch (err) {
    if (req.file) removeUploadedFile("/uploads/" + req.file.filename);
    next(err);
  }
};

exports.deleteEmployee = async (req, res, next) => {
  try {
    const { eid } = req.query;
    const employee = await Employee.findById(eid);
    if (!employee) return res.status(404).json({ status: false, message: "Employee not found." });
    if (employee.user.toString() !== req.user._id.toString()) {
      logger.warn("Unauthorized delete attempt on employee " + eid + " by user " + req.user._id);
      return res.status(403).json({ status: false, message: "Access denied. You do not own this employee record." });
    }
    const oldPicture = employee.profile_picture;
    await employee.deleteOne();
    if (oldPicture) removeUploadedFile(oldPicture);
    logger.info("Employee deleted (" + eid + ") by user " + req.user._id);
    return res.status(204).send();
  } catch (err) { next(err); }
};
