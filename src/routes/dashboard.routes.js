const { Router } = require('express');
const controller = require('../controllers/dashboard.controller');
const authenticate = require('../middlewares/auth.middleware');
const restrictTo = require('../middlewares/role.middleware');

const router = Router();
router.use(authenticate);
router.use(restrictTo('admin'));

router.get('/stats', controller.getStats);
router.get('/revenue-chart', controller.getRevenueChart);
router.get('/occupancy-chart', controller.getOccupancyChart);
router.get('/complaint-trends', controller.getComplaintTrends);

module.exports = router;
