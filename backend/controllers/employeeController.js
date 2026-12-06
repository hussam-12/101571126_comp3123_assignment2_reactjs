const Employee = require('../models/Employee');
const logger = require('../utils/logger');

const getAllEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find({ user: req.user._id }).sort({ created_at: -1 });
    logger.info(`User ${req.user.username} retrieved ${employees.length} employees`);

    const formatted = employees.map((emp) => ({
      employee_id: emp._id,
      first_name: emp.first_name,
      last_name: emp.last_name,
      email: emp.email,
      position: emp.position,
      salary: emp.salary,
      date_of_joining: emp.date_of_joining,
      department: emp.department,
      user: emp.user,
      created_at: emp.created_at,
      updated_at: emp.updated_at,
    }));

    return res.status(200).json(formatted);
  } catch (error) {
    next(error);
  }
};

const createEmployee = async (req, res, next) => {
  try {
    const {
      first_name,
      last_name,
      email,
      position,
      salary,
      date_of_joining,
      department,
    } = req.body;

    const employee = await Employee.create({
      first_name,
      last_name,
      email,
      position,
      salary,
      date_of_joining,
      department,
      user: req.user._id,
    });

    logger.info(`User ${req.user.username} created employee ${employee._id}`);

    return res.status(201).json({
      message: 'Employee created successfully.',
      employee_id: employee._id,
      employee,
    });
  } catch (error) {
    next(error);
  }
};

const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.eid);

    if (!employee) {
      return res.status(404).json({
        status: false,
        message: 'Employee not found.',
      });
    }

    if (employee.user.toString() !== req.user._id.toString()) {
      logger.warn(
        `Authorization denied: User ${req.user.username} attempted to view employee ${employee._id} owned by ${employee.user}`
      );
      return res.status(403).json({
        status: false,
        message: 'Forbidden: You do not have permission to access this employee.',
      });
    }

    logger.info(`User ${req.user.username} retrieved employee ${employee._id}`);

    return res.status(200).json({
      employee_id: employee._id,
      first_name: employee.first_name,
      last_name: employee.last_name,
      email: employee.email,
      position: employee.position,
      salary: employee.salary,
      date_of_joining: employee.date_of_joining,
      department: employee.department,
      user: employee.user,
      created_at: employee.created_at,
      updated_at: employee.updated_at,
    });
  } catch (error) {
    next(error);
  }
};

const updateEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.eid);

    if (!employee) {
      return res.status(404).json({
        status: false,
        message: 'Employee not found.',
      });
    }

    if (employee.user.toString() !== req.user._id.toString()) {
      logger.warn(
        `Authorization denied: User ${req.user.username} attempted to update employee ${employee._id} owned by ${employee.user}`
      );
      return res.status(403).json({
        status: false,
        message: 'Forbidden: You do not have permission to update this employee.',
      });
    }

    const allowedFields = [
      'first_name',
      'last_name',
      'email',
      'position',
      'salary',
      'date_of_joining',
      'department',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        employee[field] = req.body[field];
      }
    });

    await employee.save();
    logger.info(`User ${req.user.username} updated employee ${employee._id}`);

    return res.status(200).json({
      message: 'Employee details updated successfully.',
      employee_id: employee._id,
      employee,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEmployee = async (req, res, next) => {
  try {
    const { eid } = req.query;
    const employee = await Employee.findById(eid);

    if (!employee) {
      return res.status(404).json({
        status: false,
        message: 'Employee not found.',
      });
    }

    if (employee.user.toString() !== req.user._id.toString()) {
      logger.warn(
        `Authorization denied: User ${req.user.username} attempted to delete employee ${employee._id} owned by ${employee.user}`
      );
      return res.status(403).json({
        status: false,
        message: 'Forbidden: You do not have permission to delete this employee.',
      });
    }

    await Employee.deleteOne({ _id: employee._id });
    logger.info(`User ${req.user.username} deleted employee ${eid}`);

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllEmployees,
  createEmployee,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
};
