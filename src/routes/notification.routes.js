const { Router } = require('express');
const controller = require('../controllers/notification.controller');
const authenticate = require('../middlewares/auth.middleware');

const router = Router();
router.use(authenticate);

router.get('/', controller.myNotifications);
router.get('/unread-count', controller.unreadCount);
router.patch('/:id/read', controller.markAsRead);
router.patch('/read-all', controller.markAllRead);
router.delete('/:id', controller.remove);

module.exports = router;