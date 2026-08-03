const { Router } = require('express');
const controller = require('../controllers/staff.controller');
const authenticate = require('../middlewares/auth.middleware');
const restrictTo = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const { body } = require('express-validator');

const router = Router();
router.use(authenticate);
router.use(restrictTo('admin'));

router.get('/', controller.list);
router.post('/', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('role').isIn(['warden', 'security', 'cleaner']).withMessage('Invalid role'),
], validate, controller.create);
router.get('/:id', controller.getById);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
