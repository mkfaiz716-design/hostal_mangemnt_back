const { Router } = require('express');
const controller = require('../controllers/complaint.controller');
const authenticate = require('../middlewares/auth.middleware');
const restrictTo = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const { create, updateStatus } = require('../validators/complaint.validator');

const router = Router();
router.use(authenticate);

router.get('/', controller.list);
router.post('/', create, validate, controller.create);
router.get('/:id', controller.getById);
router.put('/:id/status', restrictTo('admin'), updateStatus, validate, controller.updateStatus);
router.delete('/:id', restrictTo('admin'), controller.remove);

module.exports = router;
