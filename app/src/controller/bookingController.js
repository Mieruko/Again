const db = require('../config/db');
const khachHangModel = require('../models/khachHangModel');

// POST /api/book
// payload: { ma_kh?, ten, sdt, email, time, guests, note }
async function createBooking(req, res, next) {
  const { ma_kh, ten, sdt, email, time, guests, note } = req.body;

  try {
    let customerId = ma_kh || null;

    //  Tìm hoặc tạo khách hàng
    if (!customerId) {
      // Thử tìm theo số điện thoại
      if (sdt) {
        const found = await khachHangModel.search(sdt);
        const exact = found.find(f => String(f.sdt) === String(sdt));
        if (exact) customerId = exact.ma_khach_hang;
      }

      // Nếu không có -> tạo mới
      if (!customerId) {
        const loai = email ? 'Thành viên' : 'Thường';
        const created = await khachHangModel.create({
          ten: ten || 'Khách',
          sdt: sdt || null,
          email: email || null,
          loai_khach: loai,
        });
        customerId = created.ma_khach_hang;
      }
    }

    //  Tìm bàn trống phù hợp
    const minGuests = parseInt(guests || '1', 10) || 1;

    // Query chính: tìm bàn có trạng thái chứa "trống"
    const preferredSql = `
      SELECT * FROM ban_an
      WHERE LOWER(TRIM(IFNULL(tinh_trang, ''))) LIKE '%trống%'
      AND so_nguoi >= ?
      ORDER BY so_nguoi ASC
      LIMIT 1
    `;

    let [rows] = await db.query(preferredSql, [minGuests]);
    console.log('🔍 Preferred query result:', rows);

    // Fallback nếu vẫn không có bàn
    if (!rows || rows.length === 0) {
      const fallbackSql = `
        SELECT * FROM ban_an
        WHERE so_nguoi >= ?
        AND LOWER(TRIM(IFNULL(tinh_trang,''))) NOT IN ('đã đặt trước','có người')
        ORDER BY so_nguoi ASC
        LIMIT 1
      `;
      [rows] = await db.query(fallbackSql, [minGuests]);
      console.log('🔁 Fallback query result:', rows);
    }

    // Nếu vẫn không có bàn nào
    if (!rows || rows.length === 0) {
      const [candidates] = await db.query(`
        SELECT ma_ban, ten_ban, so_nguoi, tinh_trang
        FROM ban_an
        WHERE so_nguoi >= ?
        ORDER BY so_nguoi ASC
      `, [minGuests]);

      console.warn('⚠️ Không còn bàn trống phù hợp, danh sách bàn khả dụng:', candidates);
      return res.status(409).json({
        message: 'Không còn bàn trống phù hợp',
        minGuests,
        candidates: candidates.slice(0, 10),
      });
    }

    const table = rows[0];
    console.log('✅ Bàn được chọn:', table);

    //  Cập nhật trạng thái bàn thành "Đã đặt trước"
    const notes =
      (note ? note + ' | ' : '') +
      `Đặt cho: ${ten || 'Khách'} - ${sdt || 'Không có SĐT'} - thời gian: ${time || 'Chưa rõ'}`;

    await db.query(
      'UPDATE ban_an SET tinh_trang = ?, ma_kh = ?, notes = ? WHERE ma_ban = ?',
      ['Đã đặt trước', customerId, notes, table.ma_ban]
    );

    console.log(`🪑 Đặt bàn thành công - Bàn: ${table.ten_ban}, KH: ${customerId}`);

    //  Trả về phản hồi thành công
    res.json({
      message: 'Đặt bàn thành công',
      ma_ban: table.ma_ban,
      ten_ban: table.ten_ban,
      ma_kh: customerId,
    });
  } catch (err) {
    console.error('❌ Lỗi khi đặt bàn:', err);
    next(err);
  }
}

module.exports = { createBooking };