const { Router } = require('express');
const controller = require('../controllers/notice.controller');
const authenticate = require('../middlewares/auth.middleware');
const restrictTo = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const { create, update } = require('../validators/notice.validator');

const router = Router();
router.use(authenticate);

router.get('/', controller.list);
router.post('/', restrictTo('admin'), create, validate, controller.create);
router.get('/:id', controller.getById);
router.put('/:id', restrictTo('admin'), update, validate, controller.update);
router.delete('/:id', restrictTo('admin'), controller.remove);

module.exports = router;
