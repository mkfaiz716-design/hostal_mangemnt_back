const { Router } = require('express');
const authenticate = require('../middlewares/auth.middleware');
const restrictTo = require('../middlewares/role.middleware');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const { Student, User, Fee, Complaint, Notice } = require('../models');
const { Op } = require('sequelize');

const router = Router();

// ── Mount resource routers ──────────────────────────────────────
router.use('/auth', require('./auth.routes'));
router.use('/students', require('./student.routes'));
router.use('/rooms', require('./room.routes'));
router.use('/fees', require('./fee.routes'));
router.use('/complaints', require('./complaint.routes'));
router.use('/notices', require('./notice.routes'));
router.use('/staff', require('./staff.routes'));
router.use('/dashboard', require('./dashboard.routes'));
router.use('/settings', require('./settings.routes'));
router.use('/mess-schedule', require('./mess.routes'));
router.use('/notifications', require('./notification.routes'));

// ── Student-scoped routes (resolved from req.user, no :id) ──────

router.get('/student/dashboard', authenticate, restrictTo('student'), async (req, res, next) => {
  try {
    const student = await Student.findOne({
      where: { userId: req.user.id },
      include: [
        { association: 'room' },
        { association: 'user', attributes: ['id', 'name', 'email', 'phone'] },
      ],
    });
    if (!student) throw ApiError.notFound('Student profile not found');
    const fees = await Fee.findAll({ where: { studentId: student.id }, order: [['createdAt', 'DESC']] });
    const complaints = await Complaint.findAll({ where: { studentId: student.id }, order: [['createdAt', 'DESC']] });
    const notices = await Notice.findAll({ where: { targetAudience: 'all' }, order: [['createdAt', 'DESC']], limit: 5 });
    ApiResponse.success(res, {
      student, fees, complaints, notices,
      pendingFees: fees.filter((f) => f.status === 'unpaid' || f.status === 'overdue'),
    });
  } catch (error) { next(error); }
});

router.get('/student/my-fees', authenticate, restrictTo('student'), async (req, res, next) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    if (!student) throw ApiError.notFound('Student profile not found');
    const fees = await Fee.findAll({ where: { studentId: student.id }, order: [['year', 'DESC'], ['createdAt', 'DESC']] });
    ApiResponse.success(res, { fees });
  } catch (error) { next(error); }
});

router.get('/student/my-complaints', authenticate, restrictTo('student'), async (req, res, next) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    if (!student) throw ApiError.notFound('Student profile not found');
    const complaints = await Complaint.findAll({
      where: { studentId: student.id },
      include: [{ association: 'room', attributes: ['roomNumber'] }],
      order: [['createdAt', 'DESC']],
    });
    ApiResponse.success(res, { complaints });
  } catch (error) { next(error); }
});

router.post('/student/my-complaints', authenticate, restrictTo('student'), async (req, res, next) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    if (!student) throw ApiError.notFound('Student profile not found');
    const { category, title, description, priority } = req.body;
    const complaint = await Complaint.create({
      studentId: student.id, roomId: student.roomId,
      category, title, description, priority: priority || 'medium', status: 'pending',
    });
    ApiResponse.created(res, { complaint }, 'Complaint submitted');
  } catch (error) { next(error); }
});

router.get('/student/profile', authenticate, restrictTo('student'), async (req, res, next) => {
  try {
    const student = await Student.findOne({
      where: { userId: req.user.id },
      include: [
        { association: 'user', attributes: ['id', 'name', 'email', 'phone'] },
        { association: 'room', attributes: ['id', 'roomNumber', 'floor', 'type'] },
      ],
    });
    if (!student) throw ApiError.notFound('Student profile not found');
    ApiResponse.success(res, { student });
  } catch (error) { next(error); }
});

router.put('/student/profile', authenticate, restrictTo('student'), async (req, res, next) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    if (!student) throw ApiError.notFound('Student profile not found');
    const { name, phone, guardianName, guardianPhone } = req.body;
    if (name) await User.update({ name }, { where: { id: req.user.id } });
    if (phone) await User.update({ phone }, { where: { id: req.user.id } });
    await student.update({
      guardianName: guardianName !== undefined ? guardianName : student.guardianName,
      guardianPhone: guardianPhone !== undefined ? guardianPhone : student.guardianPhone,
    });
    ApiResponse.success(res, null, 'Profile updated');
  } catch (error) { next(error); }
});

module.exports = router;
