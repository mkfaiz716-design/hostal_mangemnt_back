const { User, Student, Fee, Complaint, Room } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { paginate, formatPagination } = require('../utils/paginate');
const { Op } = require('sequelize');

// ── List students (admin — paginated, searchable, filterable) ───
exports.list = async (req, res, next) => {
  try {
    const { page, limit, offset } = paginate(req.query);
    const { search, room, floor, status } = req.query;

    const where = {};
    const userWhere = {};

    if (search) {
      userWhere[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }
    if (status) where.status = status;
    if (floor) {
      const rooms = await Room.findAll({ where: { floor: parseInt(floor) }, attributes: ['id'] });
      where.roomId = { [Op.in]: rooms.map((r) => r.id) };
    }
    if (room) where.roomId = room;

    const { count, rows } = await Student.findAndCountAll({
      where,
      include: [
        { association: 'user', where: Object.keys(userWhere).length ? userWhere : undefined, attributes: ['id', 'name', 'email', 'phone', 'role'] },
        { association: 'room', attributes: ['id', 'roomNumber', 'floor'] },
      ],
      offset,
      limit,
      order: [['createdAt', 'DESC']],
      distinct: true,
    });

    ApiResponse.paginated(res, rows, formatPagination(count, page, limit));
  } catch (error) {
    next(error);
  }
};

// ── Get single student by ID ────────────────────────────────────
exports.getById = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id, {
      include: [
        { association: 'user', attributes: ['id', 'name', 'email', 'phone', 'role'] },
        { association: 'room', attributes: ['id', 'roomNumber', 'floor', 'type'] },
        { association: 'fees' },
        { association: 'complaints' },
      ],
    });
    if (!student) throw ApiError.notFound('Student not found');
    ApiResponse.success(res, { student });
  } catch (error) {
    next(error);
  }
};

// ── Create student (admin) ──────────────────────────────────────
exports.create = async (req, res, next) => {
  try {
    const { name, email, password, phone, cnic, guardianName, guardianPhone, roomId, admissionDate } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) throw ApiError.conflict('Email already registered');

    const user = await User.create({ name, email, password, role: 'student', phone });

    const student = await Student.create({
      userId: user.id,
      cnic,
      guardianName,
      guardianPhone,
      roomId: roomId || null,
      admissionDate: admissionDate || new Date().toISOString().split('T')[0],
    });

    if (roomId) {
      await updateRoomOccupancy(roomId);
    }

    ApiResponse.created(res, { student }, 'Student created successfully');
  } catch (error) {
    next(error);
  }
};

// ── Update student ──────────────────────────────────────────────
exports.update = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) throw ApiError.notFound('Student not found');

    const { name, email, phone, cnic, guardianName, guardianPhone, status } = req.body;

    // Update User record fields
    if (name || email || phone) {
      const updates = {};
      if (name) updates.name = name;
      if (email) updates.email = email;
      if (phone) updates.phone = phone;
      await User.update(updates, { where: { id: student.userId } });
    }

    // Update Student record fields
    const studentUpdates = {};
    if (cnic !== undefined) studentUpdates.cnic = cnic;
    if (guardianName !== undefined) studentUpdates.guardianName = guardianName;
    if (guardianPhone !== undefined) studentUpdates.guardianPhone = guardianPhone;
    if (status) studentUpdates.status = status;

    await student.update(studentUpdates);

    const updated = await Student.findByPk(req.params.id, {
      include: [
        { association: 'user', attributes: ['id', 'name', 'email', 'phone'] },
        { association: 'room' },
      ],
    });

    ApiResponse.success(res, { student: updated }, 'Student updated successfully');
  } catch (error) {
    next(error);
  }
};

// ── Delete student ──────────────────────────────────────────────
exports.remove = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) throw ApiError.notFound('Student not found');

    const oldRoomId = student.roomId;
    await student.destroy();
    await User.destroy({ where: { id: student.userId } });

    if (oldRoomId) {
      await updateRoomOccupancy(oldRoomId);
    }

    ApiResponse.success(res, null, 'Student deleted successfully');
  } catch (error) {
    next(error);
  }
};

// ── Get student fees ────────────────────────────────────────────
exports.getFees = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) throw ApiError.notFound('Student not found');

    const fees = await Fee.findAll({
      where: { studentId: student.id },
      order: [['year', 'DESC'], ['createdAt', 'DESC']],
    });

    ApiResponse.success(res, { fees });
  } catch (error) {
    next(error);
  }
};

// ── Get student complaints ──────────────────────────────────────
exports.getComplaints = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) throw ApiError.notFound('Student not found');

    const complaints = await Complaint.findAll({
      where: { studentId: student.id },
      include: [{ association: 'room', attributes: ['roomNumber'] }],
      order: [['createdAt', 'DESC']],
    });

    ApiResponse.success(res, { complaints });
  } catch (error) {
    next(error);
  }
};

// ── Helper: recalculate room occupancy count & status ───────────
const updateRoomOccupancy = async (roomId) => {
  if (!roomId) return;
  const room = await Room.findByPk(roomId);
  if (!room) return;

  const count = await Student.count({ where: { roomId, status: 'active' } });

  let status = 'vacant';
  if (count >= room.capacity) status = 'full';
  else if (count > 0) status = 'partially_occupied';

  await room.update({ occupied: count, status });
};

exports.updateRoomOccupancy = updateRoomOccupancy;
