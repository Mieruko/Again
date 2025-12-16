const khModel = require('../models/khachHangModel');
const db = require('../config/db');

async function list(req, res, next) {
  try {
    const rows = await khModel.getAll();
    res.json(rows);
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const id = req.params.id;
    const kh = await khModel.getById(id);
    if (!kh) return res.status(404).json({ message: 'Không tìm thấy khách hàng' });
    res.json(kh);
  } catch (err) { next(err); }
}

async function search(req, res, next) {
  try {
    const q = req.query.q || '';
    const rows = await khModel.search(q);
    res.json(rows);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const { ten, sdt, email, password } = req.body;
    console.log('khachHangController.create - req.body keys:', Object.keys(req.body));
    // Pass raw password to model; model will hash it (rounds=10) and store in password_hash.
    const created = await khModel.create({ ten, sdt, email, password });
    res.status(201).json(created);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const id = req.params.id;
    const updated = await khModel.update(id, req.body);
    res.json(updated);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const id = req.params.id;
    await khModel.remove(id);
    res.json({ success: true });
  } catch (err) { next(err); }
}

// Get order history for a customer
async function history(req, res, next) {
  try {
    const id = req.params.id;
    const [rows] = await db.query(
      `SELECT o.ma_order, o.ma_hoa_don, o.ngay_gio_tao AS ngay_tao, cto.ma_mon, cto.soluong, m.ten_mon, m.gia
       FROM \`order\` o
       JOIN chi_tiet_order cto ON o.ma_order = cto.ma_order
       JOIN mon_an m ON cto.ma_mon = m.ma_mon
       WHERE o.ma_kh = ?
       ORDER BY o.ngay_gio_tao DESC`,
      [id]
    );
    res.json(rows);
  } catch (err) { next(err); }
}

module.exports = { list, getById, search, create, update, remove, history };
