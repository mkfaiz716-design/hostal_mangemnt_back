const { Router } = require('express');
const controller = require('../controllers/settings.controller');
const authenticate = require('../middlewares/auth.middleware');

const router = Router();
router.use(authenticate);

router.get('/', controller.getSettings);
router.put('/', controller.updateSettings);
router.put('/change-password', controller.changePassword);

module.exports = router;
