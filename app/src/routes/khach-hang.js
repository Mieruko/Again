const express = require('express');
const router = express.Router();
const khController = require('../controller/khachHangController');
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');

// Public customer endpoints (no auth)
router.get('/', khController.list);
router.get('/search', [query('q').optional().isString()], validate, khController.search);
router.get('/:id', [param('id').isInt()], validate, khController.getById);
router.post('/', [body('ten').notEmpty(), body('sdt').notEmpty(), body('password').optional().isLength({ min: 6 })], validate, khController.create);
router.put('/:id', [param('id').isInt()], validate, khController.update);
router.delete('/:id', [param('id').isInt()], validate, khController.remove);
router.get('/:id/history', [param('id').isInt()], validate, khController.history);

module.exports = router;
