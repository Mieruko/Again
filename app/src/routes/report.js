const express = require('express');
const router = express.Router();
const report = require('../controller/reportController');

// Các endpoint báo cáo công khai
router.get('/revenue', report.revenue);
router.get('/top-dishes', report.topDishes);
router.get('/export', report.exportCsv);

module.exports = router;
