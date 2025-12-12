const express = require('express');
const router = express.Router();
const nvController = require('../controller/nhanVienController');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');

// Public employee endpoints (no auth)
router.get('/', nvController.list);
router.get('/:id', [param('id').isInt()], validate, nvController.getById);
router.post('/', [
  body('ten').notEmpty(),
  body('sdt').notEmpty(),
  body('username').notEmpty(),
  body('password').isLength({ min: 6 }),
], validate, nvController.create);
router.put('/:id', [param('id').isInt()], validate, nvController.update);
router.delete('/:id', [param('id').isInt()], validate, nvController.remove);

module.exports = router;
