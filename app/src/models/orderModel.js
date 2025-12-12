const db = require('../config/db');

exports.createOrder = async (ma_ban, mon_an) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Tạo order mới
    const [orderRes] = await conn.query(
      'INSERT INTO `order` (ngay_gio_tao, tinh_trang_order, ma_ban) VALUES (NOW(), "Đang xử lý", ?)',
      [ma_ban]
    );

    const ma_order = orderRes.insertId;

    // Thêm chi tiết order
    for (const mon of mon_an) {
      await conn.query(
        'INSERT INTO chi_tiet_order (ma_order, ma_mon, soluong, gia) VALUES (?, ?, ?, (SELECT gia FROM mon_an WHERE ma_mon = ?))',
        [ma_order, mon.ma_mon, mon.soluong, mon.ma_mon]
      );
    }

    // Đặt trạng thái bàn là 'Đang dùng'
    await conn.query('UPDATE ban_an SET tinh_trang = ? WHERE ma_ban = ?', ['Đang dùng', ma_ban]);

    await conn.commit();
    return ma_order;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

// Thêm món vào order hiện có và cập nhật tổng hóa đơn liên quan (giao dịch)
exports.addItemsAndUpdateInvoice = async (ma_order, ma_hoa_don, mon_an) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    for (const mon of mon_an) {
      await conn.query(
        'INSERT INTO chi_tiet_order (ma_order, ma_mon, soluong, gia) VALUES (?, ?, ?, (SELECT gia FROM mon_an WHERE ma_mon = ?))',
        [ma_order, mon.ma_mon, mon.soluong, mon.ma_mon]
      );
    }

  // Tính lại tổng cho order này
    const [sumRows] = await conn.query('SELECT COALESCE(SUM(soluong * gia), 0) AS total FROM chi_tiet_order WHERE ma_order = ?', [ma_order]);
    const total = sumRows[0].total || 0;

  // Cập nhật tổng hóa đơn nếu có ma_hoa_don
    if (ma_hoa_don) {
      await conn.query('UPDATE hoa_don SET tong_tien = ? WHERE ma_hoa_don = ?', [total, ma_hoa_don]);
    }

    await conn.commit();
    return true;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};
