const express = require('express');
const router = express.Router();
const orderController = require('../controller/orderController');

// Tạo một order mới
router.post('/api/order', orderController.createOrder);

// (placeholder) các endpoint tương lai để lấy hoặc cập nhật order
// router.get('/api/order/:ma_ban', orderController.getByBan);
// router.put('/api/order/:ma_order', orderController.updateStatus);

module.exports = router;
