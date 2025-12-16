const express = require('express');
const bcrypt = require('bcrypt'); // dùng để kiểm tra password hash
const router = express.Router();
const db = require('../config/db'); // kết nối database (mysql2/promise pool)
const path = require('path');

// Hiển thị trang đăng nhập
router.get('/Login', (req, res) => {
  res.sendFile(path.join(__dirname, '../../pages/login.html'));
});

// Xử lý đăng nhập (async/await compatible with mysql2/promise)
router.post('/Login', async (req, res) => {
  const { username, password } = req.body;

  // Kiểm tra xem người dùng có nhập đủ không
  if (!username || !password) {
    return res.status(400).send('Vui lòng nhập đầy đủ tài khoản và mật khẩu');
  }

  try {
    const [results] = await db.query('SELECT * FROM nhan_vien WHERE username = ?', [username]);

    if (results.length === 0) {
      return res.status(401).send('Tài khoản không tồn tại');
    }

    const user = results[0];

    // So sánh mật khẩu nhập vào với password_hash trong database
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).send('Sai mật khẩu');
    }

  // TODO: cấp JWT hoặc tạo session. Tạm thời chuyển hướng tới trang BanAn.
    res.redirect('/BanAn');
  } catch (err) {
    console.error(err);
    res.status(500).send('Lỗi máy chủ');
  }
});

module.exports = router;
