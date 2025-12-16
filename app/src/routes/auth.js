const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authController = require('../controller/authController');
const { verifyToken } = require('../middleware/auth'); // Import verifyToken từ auth.js

router.post('/login', [
  body('username').notEmpty(), 
  body('password').notEmpty()
], validate, authController.login);

// Thêm route mới
router.get('/current-user', verifyToken, authController.getCurrentUser);

module.exports = router;