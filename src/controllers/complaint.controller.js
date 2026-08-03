const { Complaint, Student } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { paginate, formatPagination } = require('../utils/paginate');

exports.list = async (req, res, next) => {
  try {
    const { page, limit, offset } = paginate(req.query);
    const { status, category, priority } = req.query;
    const where = {};
    if (status) where.status = status;
    if (category) where.category = category;
    if (priority) where.priority = priority;
    const { count, rows } = await Complaint.findAndCountAll({
      where,
      include: [
        { association: 'student', include: [{ association: 'user', attributes: ['id', 'name'] }] },
        { association: 'room', attributes: ['id', 'roomNumber'] },
      ],
      offset, limit, order: [['createdAt', 'DESC']],
    });
    ApiResponse.paginated(res, rows, formatPagination(count, page, limit));
  } catch (error) { next(error); }
};

exports.getById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findByPk(req.params.id, {
      include: [
        { association: 'student', include: [{ association: 'user', attributes: ['id', 'name', 'email', 'phone'] }] },
        { association: 'room', attributes: ['id', 'roomNumber', 'floor'] },
      ],
    });
    if (!complaint) throw ApiError.notFound('Complaint not found');
    ApiResponse.success(res, { complaint });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const { category, title, description, priority = 'medium' } = req.body;
    let studentId, roomId = null;
    if (req.user.role === 'student') {
      const student = await Student.findOne({ where: { userId: req.user.id } });
      if (!student) throw ApiError.notFound('Student profile not found');
      studentId = student.id;
      roomId = student.roomId;
    }
    const complaint = await Complaint.create({ studentId, roomId, category, title, description, priority, status: 'pending' });
    const created = await Complaint.findByPk(complaint.id, {
      include: [{ association: 'student', include: [{ association: 'user', attributes: ['id', 'name'] }] }],
    });
    ApiResponse.created(res, { complaint: created }, 'Complaint submitted successfully');
  } catch (error) { next(error); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const complaint = await Complaint.findByPk(req.params.id);
    if (!complaint) throw ApiError.notFound('Complaint not found');
    const { status, adminResponse } = req.body;
    const updates = { status };
    if (adminResponse !== undefined) updates.adminResponse = adminResponse;
    if (status === 'resolved') updates.resolvedAt = new Date();
    await complaint.update(updates);
    const updated = await Complaint.findByPk(req.params.id, {
      include: [
        { association: 'student', include: [{ association: 'user', attributes: ['id', 'name'] }] },
        { association: 'room', attributes: ['id', 'roomNumber'] },
      ],
    });
    ApiResponse.success(res, { complaint: updated }, 'Complaint updated successfully');
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const complaint = await Complaint.findByPk(req.params.id);
    if (!complaint) throw ApiError.notFound('Complaint not found');
    await complaint.destroy();
    ApiResponse.success(res, null, 'Complaint deleted successfully');
  } catch (error) { next(error); }
};
