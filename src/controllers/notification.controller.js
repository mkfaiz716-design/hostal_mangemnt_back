const { Notification } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { paginate, formatPagination } = require('../utils/paginate');

exports.myNotifications = async (req, res, next) => {
  try {
    const { page, limit, offset } = paginate(req.query);
    const where = { userId: req.user.id };
    if (req.query.type) where.type = req.query.type;
    const { count, rows } = await Notification.findAndCountAll({
      where,
      offset, limit,
      order: [['createdAt', 'DESC']],
    });
    const unread = await Notification.count({ where: { userId: req.user.id, isRead: false } });
    const pagination = formatPagination(count, page, limit);
    pagination.unread = unread;
    ApiResponse.paginated(res, rows, pagination);
  } catch (error) { next(error); }
};

exports.unreadCount = async (req, res, next) => {
  try {
    const count = await Notification.count({ where: { userId: req.user.id, isRead: false } });
    ApiResponse.success(res, { count });
  } catch (error) { next(error); }
};

exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!notification) throw ApiError.notFound('Notification not found');
    await notification.update({ isRead: true });
    ApiResponse.success(res, { notification }, 'Notification marked as read');
  } catch (error) { next(error); }
};

exports.markAllRead = async (req, res, next) => {
  try {
    await Notification.update({ isRead: true }, { where: { userId: req.user.id, isRead: false } });
    ApiResponse.success(res, null, 'All notifications marked as read');
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!notification) throw ApiError.notFound('Notification not found');
    await notification.destroy();
    ApiResponse.success(res, null, 'Notification deleted');
  } catch (error) { next(error); }
};