const express = require('express');
const router = express.Router();
const bookingController = require('../controller/bookingController');
const { body } = require('express-validator');
const validate = require('../middleware/validate');

router.post('/api/book', [
  body('ten').optional().isString(),
  body('sdt').optional().isString(),
  body('email').optional().isEmail(),
  body('time').optional().isString(),
  body('guests').optional().isInt({ min: 1 }),
], validate, bookingController.createBooking);

module.exports = router;
