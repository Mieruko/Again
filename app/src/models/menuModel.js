const db = require('../config/db');

exports.getAll = async () => {
  const [rows] = await db.query('SELECT * FROM mon_an');
  return rows;
};

exports.create = async (ten_mon, loai_mon, gia) => {
  const [result] = await db.query(
    'INSERT INTO mon_an (ten_mon, loai_mon, gia) VALUES (?, ?, ?)',
    [ten_mon, loai_mon, gia]
  );
  return result.insertId;
};

exports.update = async (id, ten_mon, loai_mon, gia) => {
  await db.query(
    'UPDATE mon_an SET ten_mon = ?, loai_mon = ?, gia = ? WHERE ma_mon = ?',
    [ten_mon, loai_mon, gia, id]
  );
  return true;
};

exports.remove = async (id) => {
  await db.query('DELETE FROM mon_an WHERE ma_mon = ?', [id]);
  return true;
};
