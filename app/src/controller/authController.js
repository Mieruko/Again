const nvModel = require('../models/nhanVienModel');
const bcrypt = require('bcrypt');
const auth = require('../middleware/auth');
const db = require('../config/db');

async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    const user = await nvModel.getByUsername(username);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  // ký token

    const token = auth.sign({ ma_nhan_vien: user.ma_nhan_vien, username: user.username });
    res.json({ token, user: { ma_nhan_vien: user.ma_nhan_vien, ten: user.ten, username: user.username } });
  } catch (err) { next(err); }
}


// Thêm vào cuối file authController.js

// Trong controller/authController.js

async function getCurrentUser(req, res) {
    try {
        console.log('🔍 getCurrentUser called');
        const userId = req.user.ma_nhan_vien;
        console.log('userId:', userId);

        const query = `
          SELECT ma_nv, ten_nv, username, chuc_vu, gioi_tinh, sdt, dia_chi, ngay_sinh
          FROM nhan_vien 
          WHERE ma_nv = ?
        `;

        // 🛑 ĐÂY LÀ CHỖ SỬA LỖI PENDING/TREO:
        // Sử dụng AWAIT để chờ Promise từ db.query()
        const [results, fields] = await db.query(query, [userId]); 
        
        console.log('✅ Truy vấn DB thành công.'); // Log mới

        if (results.length === 0) {
            console.log('❌ User ID không hợp lệ trong DB.');
            return res.status(404).json({ error: 'Không tìm thấy user' });
        }
        
        const user = results[0];
        console.log('✅ User found:', user);

        res.json({
            // LƯU Ý: Đảm bảo tên thuộc tính response khớp với tên cột DB
            ma_nhan_vien: user.ma_nv, 
            ten: user.ten_nv,
            username: user.username,
            chuc_vu: user.chuc_vu,
            gioi_tinh: user.gioi_tinh,
            sdt: user.sdt,
            dia_chi: user.dia_chi,
            ngay_sinh: user.ngay_sinh
        });

    } catch (error) {
        // Bắt lỗi DB hoặc lỗi khác.
        console.error('❌ LỖI SERVER 500:', error);
        res.status(500).json({ error: 'Lỗi server', details: error.message });
    }
}

module.exports = {
  login,
  getCurrentUser, // ← Đảm bảo export
  // ... các function khác
};