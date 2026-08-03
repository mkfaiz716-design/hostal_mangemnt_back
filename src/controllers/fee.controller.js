const { Fee, Student, Invoice } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { paginate, formatPagination } = require('../utils/paginate');

exports.list = async (req, res, next) => {
  try {
    const { page, limit, offset } = paginate(req.query);
    const { status, month, studentId } = req.query;
    const where = {};
    if (status) where.status = status;
    if (month) where.month = month;
    if (studentId) where.studentId = parseInt(studentId);
    const { count, rows } = await Fee.findAndCountAll({
      where,
      include: [{ association: 'student', include: [{ association: 'user', attributes: ['id', 'name', 'email'] }] }],
      offset, limit, order: [['createdAt', 'DESC']],
    });
    // Auto-mark overdue
    for (const fee of rows) {
      if (fee.status === 'unpaid' && new Date(fee.dueDate) < new Date()) {
        await fee.update({ status: 'overdue' });
        fee.status = 'overdue';
      }
    }
    ApiResponse.paginated(res, rows, formatPagination(count, page, limit));
  } catch (error) { next(error); }
};

exports.getById = async (req, res, next) => {
  try {
    const fee = await Fee.findByPk(req.params.id, {
      include: [
        { association: 'student', include: [{ association: 'user', attributes: ['id', 'name', 'email'] }] },
        { association: 'invoice' },
      ],
    });
    if (!fee) throw ApiError.notFound('Fee not found');
    if (fee.status === 'unpaid' && new Date(fee.dueDate) < new Date()) {
      await fee.update({ status: 'overdue' });
      fee.status = 'overdue';
    }
    ApiResponse.success(res, { fee });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const { studentId, month, year, amount, dueDate, status } = req.body;
    const student = await Student.findByPk(studentId);
    if (!student) throw ApiError.notFound('Student not found');
    const existing = await Fee.findOne({ where: { studentId, month, year } });
    if (existing) throw ApiError.conflict(`Fee for ${month} ${year} already exists for this student`);
    const fee = await Fee.create({ studentId, month, year, amount, dueDate, status: status || 'unpaid' });
    const invoiceCount = await Invoice.count();
    const invoice = await Invoice.create({
      feeId: fee.id,
      invoiceNumber: `INV-${String(invoiceCount + 1).padStart(4, '0')}`,
      totalAmount: amount,
      breakdown: { rent: parseFloat(amount), utilities: 0, fines: 0, discounts: 0 },
    });
    ApiResponse.created(res, { fee, invoice }, 'Fee record created successfully');
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const fee = await Fee.findByPk(req.params.id);
    if (!fee) throw ApiError.notFound('Fee not found');
    const { status, paidDate, paymentMethod } = req.body;
    const updates = {};
    if (status) updates.status = status;
    if (paidDate !== undefined) updates.paidDate = paidDate || new Date().toISOString().split('T')[0];
    if (paymentMethod !== undefined) updates.paymentMethod = paymentMethod;
    if (status === 'paid' && !fee.paidDate) updates.paidDate = new Date().toISOString().split('T')[0];
    await fee.update(updates);
    const updated = await Fee.findByPk(req.params.id, {
      include: [{ association: 'student', include: [{ association: 'user', attributes: ['id', 'name'] }] }, { association: 'invoice' }],
    });
    ApiResponse.success(res, { fee: updated }, 'Fee updated successfully');
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const fee = await Fee.findByPk(req.params.id);
    if (!fee) throw ApiError.notFound('Fee not found');
    await Invoice.destroy({ where: { feeId: fee.id } });
    await fee.destroy();
    ApiResponse.success(res, null, 'Fee deleted successfully');
  } catch (error) { next(error); }
};

exports.getInvoice = async (req, res, next) => {
  try {
    const fee = await Fee.findByPk(req.params.id, {
      include: [
        { association: 'student', include: [{ association: 'user', attributes: ['id', 'name', 'email', 'phone'] }, { association: 'room' }] },
        { association: 'invoice' },
      ],
    });
    if (!fee) throw ApiError.notFound('Fee not found');
    ApiResponse.success(res, { fee });
  } catch (error) { next(error); }
};
