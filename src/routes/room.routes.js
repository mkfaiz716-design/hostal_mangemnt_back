const { Router } = require('express');
const controller = require('../controllers/room.controller');
const authenticate = require('../middlewares/auth.middleware');
const restrictTo = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const { create, update, allocate, vacate } = require('../validators/room.validator');

const router = Router();
router.use(authenticate);

router.get('/', controller.list);
router.post('/', restrictTo('admin'), create, validate, controller.create);
router.post('/allocate', restrictTo('admin'), allocate, validate, controller.allocate);
router.post('/vacate', restrictTo('admin'), vacate, validate, controller.vacate);
router.get('/:id', controller.getById);
router.put('/:id', restrictTo('admin'), update, validate, controller.update);
router.delete('/:id', restrictTo('admin'), controller.remove);

module.exports = router;
