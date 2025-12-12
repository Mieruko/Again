const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authController = require('../controller/authController');

router.post('/login', [body('username').notEmpty(), body('password').notEmpty()], validate, authController.login);

module.exports = router;
