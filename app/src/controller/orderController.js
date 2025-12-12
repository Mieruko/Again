const orderModel = require('../models/orderModel');
const invoiceModel = require('../models/invoiceModel');
const db = require('../config/db');

exports.createOrder = async (req, res, next) => {
  const { ma_ban, mon_an } = req.body;
  if (!ma_ban || !Array.isArray(mon_an) || mon_an.length === 0) {
    return res.status(400).json({ message: 'ma_ban và mon_an (mảng) là bắt buộc' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

  // Khoá bản ghi hóa đơn chưa trả mới nhất cho bàn này để tránh race condition
    const [invRows] = await conn.query(
      'SELECT ma_hoa_don, ma_order FROM hoa_don WHERE ma_ban = ? AND (tinh_trang_thanh_toan IS NULL OR tinh_trang_thanh_toan != ?) ORDER BY ngay_lap DESC LIMIT 1 FOR UPDATE',
      [ma_ban, 'Đã thanh toán']
    );

    if (invRows.length > 0) {
  // Gộp vào hóa đơn hiện có
      const inv = invRows[0];
      let targetOrderId = inv.ma_order;

  // Nếu hóa đơn chưa liên kết order, tạo order mới và liên kết
      if (!targetOrderId) {
        const [orderRes] = await conn.query(
          'INSERT INTO `order` (ngay_gio_tao, tinh_trang_order, ma_ban) VALUES (NOW(), ?, ?)',
          ['Đang xử lý', ma_ban]
        );
        targetOrderId = orderRes.insertId;
        await conn.query('UPDATE hoa_don SET ma_order = ? WHERE ma_hoa_don = ?', [targetOrderId, inv.ma_hoa_don]);
      }

  // Chèn các mục vào order đích
      for (const mon of mon_an) {
        await conn.query(
          'INSERT INTO chi_tiet_order (ma_order, ma_mon, soluong, gia) VALUES (?, ?, ?, (SELECT gia FROM mon_an WHERE ma_mon = ?))',
          [targetOrderId, mon.ma_mon, mon.soluong, mon.ma_mon]
        );
      }

  // Tính lại tổng và cập nhật hóa đơn
      const [sumRows] = await conn.query('SELECT COALESCE(SUM(soluong * gia), 0) AS total FROM chi_tiet_order WHERE ma_order = ?', [targetOrderId]);
      const total = sumRows[0].total || 0;
      await conn.query('UPDATE hoa_don SET tong_tien = ? WHERE ma_hoa_don = ?', [total, inv.ma_hoa_don]);

  // Cập nhật trạng thái bàn
      await conn.query('UPDATE ban_an SET tinh_trang = ? WHERE ma_ban = ?', ['Đang dùng', ma_ban]);

      await conn.commit();

      const full = await invoiceModel.getFullById(inv.ma_hoa_don);
      return res.status(200).json({ message: '✅ Đã gộp vào hóa đơn hiện có', invoice: full });
    }

  // Không có hóa đơn chưa thanh toán -> tạo order và hóa đơn mới
    const [orderRes] = await conn.query(
      'INSERT INTO `order` (ngay_gio_tao, tinh_trang_order, ma_ban) VALUES (NOW(), ?, ?)',
      ['Đang xử lý', ma_ban]
    );
    const ma_order = orderRes.insertId;

    for (const mon of mon_an) {
      await conn.query(
        'INSERT INTO chi_tiet_order (ma_order, ma_mon, soluong, gia) VALUES (?, ?, ?, (SELECT gia FROM mon_an WHERE ma_mon = ?))',
        [ma_order, mon.ma_mon, mon.soluong, mon.ma_mon]
      );
    }

  // Tính tổng
    const [rows] = await conn.query('SELECT COALESCE(SUM(soluong * gia), 0) AS total FROM chi_tiet_order WHERE ma_order = ?', [ma_order]);
    const tong_tien = rows[0].total || 0;

  // Tạo hóa đơn liên kết với order này
    const [invRes] = await conn.query(
      'INSERT INTO hoa_don (ngay_lap, tong_tien, tinh_trang_thanh_toan, phuong_thuc, ma_order, ma_ban) VALUES (NOW(), ?, ?, ?, ?, ?)',
      [tong_tien, 'Chưa thanh toán', null, ma_order, ma_ban]
    );
    const ma_hoa_don = invRes.insertId;

  // Cập nhật trạng thái bàn
    await conn.query('UPDATE ban_an SET tinh_trang = ? WHERE ma_ban = ?', ['Đang dùng', ma_ban]);

    await conn.commit();

    const full = await invoiceModel.getFullById(ma_hoa_don);
    res.status(201).json({ message: '✅ Đặt món thành công!', invoice: full });
  } catch (err) {
    await conn.rollback();
    console.error('❌ Lỗi tạo order (transaction):', err);
    next(err);
  } finally {
    conn.release();
  }
};
