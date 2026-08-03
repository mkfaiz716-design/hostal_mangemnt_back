const { Room, Student, RoomAllocation } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { paginate, formatPagination } = require('../utils/paginate');
const { Op } = require('sequelize');
const sequelize = require('../config/db');

exports.list = async (req, res, next) => {
  try {
    const { page, limit, offset } = paginate(req.query);
    const { floor, type, status } = req.query;
    const where = {};
    if (floor) where.floor = parseInt(floor);
    if (type) where.type = type;
    if (status) where.status = status;
    const { count, rows } = await Room.findAndCountAll({
      where,
      include: [{ association: 'residents', include: [{ association: 'user', attributes: ['id', 'name', 'email'] }] }],
      offset, limit,
      order: [['floor', 'ASC'], ['roomNumber', 'ASC']],
    });
    ApiResponse.paginated(res, rows, formatPagination(count, page, limit));
  } catch (error) { next(error); }
};

exports.getById = async (req, res, next) => {
  try {
    const room = await Room.findByPk(req.params.id, {
      include: [{ association: 'residents', include: [{ association: 'user', attributes: ['id', 'name', 'email'] }] }],
    });
    if (!room) throw ApiError.notFound('Room not found');
    ApiResponse.success(res, { room });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const { roomNumber, floor, type, capacity, monthlyRent } = req.body;
    const existing = await Room.findOne({ where: { roomNumber } });
    if (existing) throw ApiError.conflict('Room number already exists');
    const room = await Room.create({ roomNumber, floor, type, capacity, monthlyRent, occupied: 0, status: 'vacant' });
    ApiResponse.created(res, { room }, 'Room created successfully');
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) throw ApiError.notFound('Room not found');
    const { roomNumber, floor, type, capacity, monthlyRent } = req.body;
    if (roomNumber && roomNumber !== room.roomNumber) {
      const existing = await Room.findOne({ where: { roomNumber } });
      if (existing) throw ApiError.conflict('Room number already exists');
    }
    await room.update({
      roomNumber: roomNumber || room.roomNumber,
      floor: floor !== undefined ? floor : room.floor,
      type: type || room.type,
      capacity: capacity !== undefined ? capacity : room.capacity,
      monthlyRent: monthlyRent !== undefined ? monthlyRent : room.monthlyRent,
    });
    if (capacity) {
      let status = 'vacant';
      if (room.occupied >= room.capacity) status = 'full';
      else if (room.occupied > 0) status = 'partially_occupied';
      await room.update({ status });
    }
    ApiResponse.success(res, { room }, 'Room updated successfully');
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) throw ApiError.notFound('Room not found');
    const activeStudents = await Student.count({ where: { roomId: room.id, status: 'active' } });
    if (activeStudents > 0) throw ApiError.conflict(`Cannot delete room: ${activeStudents} student(s) currently assigned.`);
    await room.destroy();
    ApiResponse.success(res, null, 'Room deleted successfully');
  } catch (error) { next(error); }
};

exports.allocate = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const { studentId, roomId } = req.body;
    const student = await Student.findByPk(studentId, { transaction });
    if (!student) throw ApiError.notFound('Student not found');
    const room = await Room.findByPk(roomId, { transaction });
    if (!room) throw ApiError.notFound('Room not found');
    if (room.occupied >= room.capacity) throw ApiError.conflict('Room is at full capacity');
    if (student.roomId) {
      await RoomAllocation.update({ isCurrent: false, vacatedDate: new Date().toISOString().split('T')[0] }, { where: { studentId, isCurrent: true }, transaction });
      await recalcRoom(student.roomId, transaction);
    }
    student.roomId = roomId;
    await student.save({ transaction });
    await RoomAllocation.create({ studentId, roomId, allocatedDate: new Date().toISOString().split('T')[0], isCurrent: true }, { transaction });
    await recalcRoom(roomId, transaction);
    await transaction.commit();
    const updated = await Student.findByPk(studentId, { include: [{ association: 'room' }, { association: 'user', attributes: ['id', 'name', 'email'] }] });
    ApiResponse.success(res, { student: updated }, 'Room allocated successfully');
  } catch (error) { await transaction.rollback(); next(error); }
};

exports.vacate = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const { studentId } = req.body;
    const student = await Student.findByPk(studentId, { transaction });
    if (!student) throw ApiError.notFound('Student not found');
    if (!student.roomId) throw ApiError.badRequest('Student is not assigned to any room');
    const oldRoomId = student.roomId;
    await RoomAllocation.update({ isCurrent: false, vacatedDate: new Date().toISOString().split('T')[0] }, { where: { studentId, isCurrent: true }, transaction });
    student.roomId = null;
    await student.save({ transaction });
    await recalcRoom(oldRoomId, transaction);
    await transaction.commit();
    ApiResponse.success(res, null, 'Room vacated successfully');
  } catch (error) { await transaction.rollback(); next(error); }
};

async function recalcRoom(roomId, transaction) {
  const room = await Room.findByPk(roomId, { transaction });
  if (!room) return;
  const count = await Student.count({ where: { roomId, status: 'active' }, transaction });
  let status = 'vacant';
  if (count >= room.capacity) status = 'full';
  else if (count > 0) status = 'partially_occupied';
  await room.update({ occupied: count, status }, { transaction });
}
