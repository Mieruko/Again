// routes/banan.js
const express = require('express');
const router = express.Router();
const banAnController = require('../controller/bananController');

router.get('/api/BanAn', banAnController.getAllBanAn);
router.get('/api/BanAn/:id', banAnController.getBanAnById);
router.put('/api/BanAn/:id', banAnController.updateStatus); // ✅ cập nhật trạng thái

router.get('/BanAn', (req, res) => {
  const path = require('path');
  res.sendFile(path.join(__dirname, '../../pages/ban-an.html'));
});

module.exports = router;
