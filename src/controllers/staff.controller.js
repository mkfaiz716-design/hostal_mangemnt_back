const { Staff } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

exports.list = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.role) where.role = req.query.role;
    const staff = await Staff.findAll({ where, order: [['name', 'ASC']] });
    ApiResponse.success(res, { staff });
  } catch (error) { next(error); }
};

exports.getById = async (req, res, next) => {
  try {
    const staff = await Staff.findByPk(req.params.id);
    if (!staff) throw ApiError.notFound('Staff member not found');
    ApiResponse.success(res, { staff });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, role, shift, email, phone, hireDate, status } = req.body;
    if (email) {
      const existing = await Staff.findOne({ where: { email } });
      if (existing) throw ApiError.conflict('Email already exists');
    }
    const staff = await Staff.create({ name, role, shift, email, phone, hireDate, status: status || 'active' });
    ApiResponse.created(res, { staff }, 'Staff member created successfully');
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const staff = await Staff.findByPk(req.params.id);
    if (!staff) throw ApiError.notFound('Staff member not found');
    const { name, role, shift, email, phone, hireDate, status } = req.body;
    if (email && email !== staff.email) {
      const existing = await Staff.findOne({ where: { email } });
      if (existing) throw ApiError.conflict('Email already exists');
    }
    await staff.update({
      name: name || staff.name, role: role || staff.role, shift: shift || staff.shift,
      email: email !== undefined ? email : staff.email, phone: phone !== undefined ? phone : staff.phone,
      hireDate: hireDate || staff.hireDate, status: status || staff.status,
    });
    ApiResponse.success(res, { staff }, 'Staff updated successfully');
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const staff = await Staff.findByPk(req.params.id);
    if (!staff) throw ApiError.notFound('Staff member not found');
    await staff.destroy();
    ApiResponse.success(res, null, 'Staff deleted successfully');
  } catch (error) { next(error); }
};
