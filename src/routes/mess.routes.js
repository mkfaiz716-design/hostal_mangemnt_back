const { Router } = require('express');
const { MessSchedule } = require('../models');
const authenticate = require('../middlewares/auth.middleware');
const restrictTo = require('../middlewares/role.middleware');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

const router = Router();

// GET /mess-schedule — anyone authenticated can view
router.get('/', authenticate, async (req, res, next) => {
  try {
    const schedule = await MessSchedule.findAll({
      order: [['id', 'ASC']],
    });
    ApiResponse.success(res, { schedule });
  } catch (error) {
    next(error);
  }
});

// PUT /mess-schedule/:id — admin only can update
router.put('/:id', authenticate, restrictTo('admin'), async (req, res, next) => {
  try {
    const item = await MessSchedule.findByPk(req.params.id);
    if (!item) throw ApiError.notFound('Schedule entry not found');
    const { breakfast, lunch, dinner, breakfastTime, lunchTime, dinnerTime, note } = req.body;
    await item.update({
      breakfast: breakfast !== undefined ? breakfast : item.breakfast,
      lunch: lunch !== undefined ? lunch : item.lunch,
      dinner: dinner !== undefined ? dinner : item.dinner,
      breakfastTime: breakfastTime !== undefined ? breakfastTime : item.breakfastTime,
      lunchTime: lunchTime !== undefined ? lunchTime : item.lunchTime,
      dinnerTime: dinnerTime !== undefined ? dinnerTime : item.dinnerTime,
      note: note !== undefined ? note : item.note,
    });
    ApiResponse.success(res, { schedule: item }, 'Schedule updated');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
