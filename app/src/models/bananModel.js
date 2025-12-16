// models/bananModel.js
const db = require('../config/db');

const BanAnModel = {
  async getAll() {
    const [rows] = await db.query('SELECT * FROM ban_an');
    return rows;
  },

  async getById(id) {
    const [rows] = await db.query('SELECT * FROM ban_an WHERE ma_ban = ?', [id]);
    return rows[0];
  },

  async updateStatus(id, tinh_trang) {
    const [result] = await db.query(
      'UPDATE ban_an SET tinh_trang = ? WHERE ma_ban = ?',
      [tinh_trang, id]
    );
    return result;
  }
};

module.exports = BanAnModel;
