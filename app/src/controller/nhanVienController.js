const nvModel = require('../models/nhanVienModel');
const bcrypt = require('bcrypt');



async function list(req, res, next) {
  try {
    const rows = await nvModel.getAll();
    res.json(rows);
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const id = req.params.id;
    const nv = await nvModel.getById(id);
    if (!nv) return res.status(404).json({ message: 'Không tìm thấy nhân viên' });
    res.json(nv);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const { ten, ngay_sinh, gioi_tinh, chuc_vu, sdt, dia_chi, username, password } = req.body;
    const existing = await nvModel.getByUsername(username);
    if (existing) return res.status(400).json({ message: 'Username đã tồn tại' });
    const hash = await bcrypt.hash(password, 10);
    const created = await nvModel.create({ ten, ngay_sinh, gioi_tinh, chuc_vu, sdt, dia_chi, username, password: hash });
    res.status(201).json(created);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const id = req.params.id;
    const payload = { ...req.body };
    if (payload.password) payload.password = await bcrypt.hash(payload.password, 10);
  // chỉ cho phép một số trường nhất định được cập nhật
    const allowed = {};
    for (const k of ['ten','ngay_sinh','gioi_tinh','chuc_vu','sdt','dia_chi','username','password']) {
      if (payload[k] !== undefined) allowed[k] = payload[k];
    }
    const updated = await nvModel.update(id, allowed);
    res.json(updated);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const id = req.params.id;
    await nvModel.remove(id);
    res.json({ success: true });
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, update, remove };
