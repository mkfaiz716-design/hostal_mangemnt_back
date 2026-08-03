const { Notice } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { paginate, formatPagination } = require('../utils/paginate');
const { Op } = require('sequelize');

exports.list = async (req, res, next) => {
  try {
    const { page, limit, offset } = paginate(req.query);
    const where = {};
    if (req.user?.role === 'student') {
      where[Op.or] = [
        { targetAudience: 'all' },
        { targetAudience: 'floor', targetFloor: null },
      ];
    }
    const { count, rows } = await Notice.findAndCountAll({
      where,
      include: [{ association: 'poster', attributes: ['id', 'name'] }],
      offset, limit, order: [['createdAt', 'DESC']],
    });
    ApiResponse.paginated(res, rows, formatPagination(count, page, limit));
  } catch (error) { next(error); }
};

exports.getById = async (req, res, next) => {
  try {
    const notice = await Notice.findByPk(req.params.id, {
      include: [{ association: 'poster', attributes: ['id', 'name'] }],
    });
    if (!notice) throw ApiError.notFound('Notice not found');
    ApiResponse.success(res, { notice });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const { title, message, priority = 'medium', targetAudience = 'all', targetFloor } = req.body;
    const notice = await Notice.create({
      title, message, priority, targetAudience,
      targetFloor: targetAudience === 'floor' ? targetFloor : null,
      postedBy: req.user.id,
    });
    const created = await Notice.findByPk(notice.id, {
      include: [{ association: 'poster', attributes: ['id', 'name'] }],
    });
    ApiResponse.created(res, { notice: created }, 'Notice published successfully');
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const notice = await Notice.findByPk(req.params.id);
    if (!notice) throw ApiError.notFound('Notice not found');
    const { title, message, priority, targetAudience, targetFloor } = req.body;
    await notice.update({
      title: title || notice.title,
      message: message || notice.message,
      priority: priority || notice.priority,
      targetAudience: targetAudience || notice.targetAudience,
      targetFloor: targetAudience === 'floor' ? (targetFloor || notice.targetFloor) : null,
    });
    ApiResponse.success(res, { notice }, 'Notice updated successfully');
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const notice = await Notice.findByPk(req.params.id);
    if (!notice) throw ApiError.notFound('Notice not found');
    await notice.destroy();
    ApiResponse.success(res, null, 'Notice deleted successfully');
  } catch (error) { next(error); }
};
