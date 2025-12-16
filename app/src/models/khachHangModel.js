const db = require('../config/db');
const bcrypt = require('bcrypt');

const table = 'khach_hang';

// adapt to schema: ma_kh, ten_kh, sdt, email
async function getAll() {
  const sql = `SELECT ma_kh AS ma_khach_hang, ten_kh AS ten, sdt, email, loai_khach FROM ${table}`;
  // console.log('khachHangModel.getAll SQL ->', sql);
  const [rows] = await db.query(sql);
  return rows;
}

async function getById(id) {
  const [rows] = await db.query(`SELECT ma_kh AS ma_khach_hang, ten_kh AS ten, sdt, email, loai_khach FROM ${table} WHERE ma_kh = ?`, [id]);
  return rows[0];
}

async function search(q) {
  const like = `%${q}%`;
  const [rows] = await db.query(`SELECT ma_kh AS ma_khach_hang, ten_kh AS ten, sdt, email, loai_khach FROM ${table} WHERE ten_kh LIKE ? OR sdt LIKE ?`, [like, like]);
  return rows;
}

async function create(kh) {
  const { ten, sdt, email, loai_khach, password } = kh;
  if (password) {
    // If a raw password string was provided (not a bcrypt hash), hash it here.
    let hashToStore = password;
    if (!String(password).startsWith('$2')) {
      // rounds: 10
      try {
        hashToStore = await bcrypt.hash(password, 10);
      } catch (err) {
        // Fail fast: hashing failed. Do not silently insert without password.
        console.error('khachHangModel.create: bcrypt.hash failed', err);
        throw new Error('Unable to hash password');
      }
    }

    // hashToStore should now be a bcrypt hash
    if (!hashToStore) {
      throw new Error('khachHangModel.create: password present but hash is empty');
    }

    try {
      const [result] = await db.query(`INSERT INTO ${table} (ten_kh, sdt, email, loai_khach, password_hash) VALUES (?, ?, ?, ?, ?)`, [ten, sdt, email, loai_khach || null, hashToStore]);
      return { ma_khach_hang: result.insertId, ten, sdt, email, loai_khach: loai_khach || null };
    } catch (err) {
      // If the column doesn't exist, surface a clear error rather than silently inserting without password.
      console.error('khachHangModel.create: insert with password_hash failed', err && err.code, err && err.message);
      if (err && err.code === 'ER_BAD_FIELD_ERROR') {
        throw new Error('Database schema missing password_hash column');
      }
      throw err;
    }
  }

  // No password provided: insert without password_hash
  const [result] = await db.query(`INSERT INTO ${table} (ten_kh, sdt, email, loai_khach) VALUES (?, ?, ?, ?)`, [ten, sdt, email, loai_khach || null]);
  return { ma_khach_hang: result.insertId, ten, sdt, email, loai_khach: loai_khach || null };
}

async function update(id, kh) {
  const fields = [];
  const values = [];
  if (kh.ten) { fields.push('ten_kh = ?'); values.push(kh.ten); }
  if (kh.sdt) { fields.push('sdt = ?'); values.push(kh.sdt); }
  if (kh.email) { fields.push('email = ?'); values.push(kh.email); }
  if (kh.loai_khach) { fields.push('loai_khach = ?'); values.push(kh.loai_khach); }
  if (!fields.length) return getById(id);
  values.push(id);
  await db.query(`UPDATE ${table} SET ${fields.join(', ')} WHERE ma_kh = ?`, values);
  return getById(id);
}

async function remove(id) {
  await db.query(`DELETE FROM ${table} WHERE ma_kh = ?`, [id]);
  return true;
}

module.exports = { getAll, getById, search, create, update, remove };
