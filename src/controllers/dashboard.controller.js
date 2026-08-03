const { Student, Room, Fee, Complaint } = require('../models');
const ApiResponse = require('../utils/ApiResponse');
const { Op, fn, col, literal } = require('sequelize');

exports.getStats = async (req, res, next) => {
  try {
    const totalStudents = await Student.count({ where: { status: 'active' } });
    const totalRooms = await Room.count();
    const occupiedRooms = await Room.count({ where: { status: { [Op.ne]: 'vacant' } } });
    const vacantRooms = totalRooms - occupiedRooms;
    const pendingFees = await Fee.count({ where: { status: { [Op.in]: ['unpaid', 'overdue'] } } });
    const pendingComplaints = await Complaint.count({ where: { status: { [Op.ne]: 'resolved' } } });
    const paidFees = await Fee.sum('amount', { where: { status: 'paid' } });
    ApiResponse.success(res, {
      stats: {
        totalStudents, totalRooms, occupiedRooms, vacantRooms,
        occupancyRate: totalRooms ? Math.round((occupiedRooms / totalRooms) * 100) : 0,
        pendingFees, pendingComplaints, totalRevenue: paidFees || 0,
      },
    });
  } catch (error) { next(error); }
};

exports.getRevenueChart = async (req, res, next) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const revenue = await Fee.findAll({
      attributes: [
        'month', 'year',
        [fn('SUM', literal("CASE WHEN status = 'paid' THEN amount ELSE 0 END")), 'revenue'],
        [fn('SUM', literal("CASE WHEN status = 'unpaid' OR status = 'overdue' THEN amount ELSE 0 END")), 'pending'],
      ],
      where: { createdAt: { [Op.gte]: sixMonthsAgo } },
      group: ['year', 'month'],
      order: [['year', 'ASC'], [literal("FIELD(month, 'January','February','March','April','May','June','July','August','September','October','November','December')"), 'ASC']],
    });
    ApiResponse.success(res, { revenue });
  } catch (error) { next(error); }
};

exports.getOccupancyChart = async (req, res, next) => {
  try {
    const totalCapacity = await Room.sum('capacity');
    const totalOccupied = await Room.sum('occupied');
    ApiResponse.success(res, {
      occupancy: {
        totalCapacity: totalCapacity || 0,
        totalOccupied: totalOccupied || 0,
        totalVacant: (totalCapacity || 0) - (totalOccupied || 0),
      },
    });
  } catch (error) { next(error); }
};

exports.getComplaintTrends = async (req, res, next) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const trends = await Complaint.findAll({
      attributes: [
        [fn('MONTH', col('created_at')), 'month'],
        [fn('YEAR', col('created_at')), 'year'],
        [fn('COUNT', col('id')), 'count'],
      ],
      where: { createdAt: { [Op.gte]: sixMonthsAgo } },
      group: ['year', 'month'],
      order: [[fn('YEAR', col('created_at')), 'ASC'], [fn('MONTH', col('created_at')), 'ASC']],
    });
    ApiResponse.success(res, { trends });
  } catch (error) { next(error); }
};
