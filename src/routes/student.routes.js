const { Router } = require('express');
const controller = require('../controllers/student.controller');
const authenticate = require('../middlewares/auth.middleware');
const restrictTo = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const { create, update } = require('../validators/student.validator');

const router = Router();
router.use(authenticate);

router.get('/', restrictTo('admin'), controller.list);
router.post('/', restrictTo('admin'), create, validate, controller.create);
router.get('/:id', restrictTo('admin'), controller.getById);
router.put('/:id', restrictTo('admin'), update, validate, controller.update);
router.delete('/:id', restrictTo('admin'), controller.remove);
router.get('/:id/fees', restrictTo('admin'), controller.getFees);
router.get('/:id/complaints', restrictTo('admin'), controller.getComplaints);

module.exports = router;
