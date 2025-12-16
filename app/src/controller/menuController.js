const menuModel = require('../models/menuModel');

exports.getAll = async (req, res) => {
  try {
    const result = await menuModel.getAll();
    res.json(result);
  } catch (err) {
    console.error('❌ Lỗi lấy danh sách món ăn:', err);
    res.status(500).json({ message: 'Lỗi server khi lấy menu' });
  }
};

exports.create = async (req, res) => {
  try {
    const { ten_mon, loai_mon, gia } = req.body;
    const id = await menuModel.create(ten_mon, loai_mon, gia);
    res.json({ message: '✅ Thêm món thành công', id });
  } catch (err) {
    console.error('❌ Lỗi thêm món:', err);
    res.status(500).json({ message: 'Lỗi server khi thêm món' });
  }
};

exports.update = async (req, res) => {
  try {
    const id = req.params.id;
    const { ten_mon, loai_mon, gia } = req.body;
    await menuModel.update(id, ten_mon, loai_mon, gia);
    res.json({ message: '✅ Cập nhật món thành công' });
  } catch (err) {
    console.error('❌ Lỗi cập nhật món:', err);
    res.status(500).json({ message: 'Lỗi server khi cập nhật món' });
  }
};

exports.remove = async (req, res) => {
  try {
    const id = req.params.id;
    await menuModel.remove(id);
    res.json({ message: '🗑️ Xóa món thành công' });
  } catch (err) {
    console.error('❌ Lỗi xóa món:', err);
    res.status(500).json({ message: 'Lỗi server khi xóa món' });
  }
};
