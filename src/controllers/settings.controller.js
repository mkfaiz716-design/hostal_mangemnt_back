const { User } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

exports.getSettings = async (req, res, next) => {
  try {
    const admin = await User.findOne({ where: { role: 'admin' }, attributes: ['id', 'name', 'email', 'phone'] });
    const settings = {
      hostelName: 'Blue Himalayan Boys Hostel',
      address: '123 Main Street, City Center',
      phone: '051-1234567',
      email: 'info@hostel.com',
      admin: admin ? { name: admin.name, email: admin.email } : null,
    };
    ApiResponse.success(res, { settings });
  } catch (error) { next(error); }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const { hostelName, address, phone, email } = req.body;
    // In a real app, save these to a settings table
    const settings = { hostelName, address, phone, email };
    ApiResponse.success(res, { settings }, 'Settings updated successfully');
  } catch (error) { next(error); }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.scope('withPassword').findByPk(req.user.id);
    if (!user) throw ApiError.notFound('User not found');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) throw ApiError.badRequest('Current password is incorrect');
    user.password = newPassword;
    await user.save();
    ApiResponse.success(res, null, 'Password changed successfully');
  } catch (error) { next(error); }
};
