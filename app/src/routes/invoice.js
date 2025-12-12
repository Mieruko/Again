const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const invoiceController = require('../controller/invoiceController');
const validate = require('../middleware/validate');

// GET /api/invoices
router.get('/api/invoices', invoiceController.getAll);

// GET /api/invoices/:id
router.get('/api/invoices/:id', [param('id').isInt().toInt()], validate, invoiceController.getById);

// POST /api/invoices  -> create invoice
router.post(
  '/api/invoices',
  [
    body('tong_tien').isFloat({ min: 0 }).withMessage('tong_tien is required'),
    body('ma_order').optional().isInt(),
    body('ma_ban').optional().isInt(),
    body('ma_kh').optional().isInt(),
  ],
  validate,
  invoiceController.create
);

// POST /api/invoices/:id/pay
router.post(
  '/api/invoices/:id/pay',
  [param('id').isInt().toInt(), body('phuong_thuc').isString().notEmpty()],
  validate,
  invoiceController.pay
);

module.exports = router;
