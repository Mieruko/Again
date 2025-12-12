const db = require('../config/db');

const table = 'nhan_vien';

// Note: database columns use ma_nv, ten_nv, ngay_sinh, gioi_tinh, chuc_vu, sdt, dia_chi, username, password_hash
async function getAll() {
  const [rows] = await db.query(`SELECT ma_nv AS ma_nhan_vien, ten_nv AS ten, ngay_sinh, gioi_tinh, chuc_vu, sdt, dia_chi, username FROM ${table}`);
  return rows;
}

async function getById(id) {
  const [rows] = await db.query(`SELECT ma_nv AS ma_nhan_vien, ten_nv AS ten, ngay_sinh, gioi_tinh, chuc_vu, sdt, dia_chi, username FROM ${table} WHERE ma_nv = ?`, [id]);
  return rows[0];
}

async function getByUsername(username) {
  const [rows] = await db.query(`SELECT ma_nv AS ma_nhan_vien, ten_nv AS ten, ngay_sinh, gioi_tinh, chuc_vu, sdt, dia_chi, username, password_hash AS password FROM ${table} WHERE username = ?`, [username]);
  return rows[0];
}

async function create(nv) {
  const { ten, ngay_sinh, gioi_tinh, chuc_vu, sdt, dia_chi, username, password } = nv;
  const [result] = await db.query(
    `INSERT INTO ${table} (ten_nv, ngay_sinh, gioi_tinh, chuc_vu, sdt, dia_chi, username, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [ten, ngay_sinh || null, gioi_tinh || null, chuc_vu || null, sdt || null, dia_chi || null, username, password]
  );
  return { ma_nhan_vien: result.insertId, ten, ngay_sinh, gioi_tinh, chuc_vu, sdt, dia_chi, username };
}

async function update(id, nv) {
  const fields = [];
  const values = [];
  if (nv.ten) { fields.push('ten_nv = ?'); values.push(nv.ten); }
  if (nv.ngay_sinh) { fields.push('ngay_sinh = ?'); values.push(nv.ngay_sinh); }
  if (nv.gioi_tinh) { fields.push('gioi_tinh = ?'); values.push(nv.gioi_tinh); }
  if (nv.chuc_vu) { fields.push('chuc_vu = ?'); values.push(nv.chuc_vu); }
  if (nv.sdt) { fields.push('sdt = ?'); values.push(nv.sdt); }
  if (nv.dia_chi) { fields.push('dia_chi = ?'); values.push(nv.dia_chi); }
  if (nv.username) { fields.push('username = ?'); values.push(nv.username); }
  if (nv.password) { fields.push('password_hash = ?'); values.push(nv.password); }
  if (!fields.length) return getById(id);
  values.push(id);
  await db.query(`UPDATE ${table} SET ${fields.join(', ')} WHERE ma_nv = ?`, values);
  return getById(id);
}

async function remove(id) {
  await db.query(`DELETE FROM ${table} WHERE ma_nv = ?`, [id]);
  return true;
}

module.exports = {
  getAll,
  getById,
  getByUsername,
  create,
  update,
  remove,
};
