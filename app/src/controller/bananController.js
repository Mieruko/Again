// controllers/bananController.js
const BanAnModel = require('../models/bananModel');

exports.getAllBanAn = async (req, res) => {
  try {
    const data = await BanAnModel.getAll();
    res.json(data);
  } catch (err) {
    console.error('Lỗi lấy danh sách bàn ăn:', err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.getBanAnById = async (req, res) => {
  try {
    const ban = await BanAnModel.getById(req.params.id);
    res.json(ban);
  } catch (err) {
    console.error('Lỗi lấy chi tiết bàn:', err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { tinh_trang } = req.body;
    await BanAnModel.updateStatus(req.params.id, tinh_trang);
    res.json({ message: 'Cập nhật trạng thái thành công!' });
  } catch (err) {
    console.error('Lỗi cập nhật trạng thái:', err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
