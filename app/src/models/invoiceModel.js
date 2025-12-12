const db = require('../config/db');

exports.getAll = async () => {
  const [rows] = await db.query('SELECT * FROM hoa_don ORDER BY ngay_lap DESC');
  return rows;
};

exports.getById = async (id) => {
  const [rows] = await db.query('SELECT * FROM hoa_don WHERE ma_hoa_don = ?', [id]);
  return rows[0];
};

// Trả về hóa đơn đầy đủ bao gồm các mục order và thông tin order cơ bản
exports.getFullById = async (ma_hoa_don) => {
  // Lấy hóa đơn và thông tin order cơ bản
  const [invRows] = await db.query(
    `SELECT hd.*, o.ma_order, o.tinh_trang_order, o.ma_ban
     FROM hoa_don hd
     LEFT JOIN \`order\` o ON hd.ma_order = o.ma_order
     WHERE hd.ma_hoa_don = ?`,
    [ma_hoa_don]
  );
  const invoice = invRows[0];
  if (!invoice) return null;

  // Lấy các mục cho order liên quan (nếu có)
  let items = [];
  if (invoice.ma_order) {
    const [itemRows] = await db.query(
      `SELECT ct.ma_mon, m.ten_mon, ct.soluong, ct.gia, (ct.soluong * ct.gia) as thanh_tien
       FROM chi_tiet_order ct
       LEFT JOIN mon_an m ON ct.ma_mon = m.ma_mon
       WHERE ct.ma_order = ?`,
      [invoice.ma_order]
    );
    items = itemRows;
  }

  // Tùy chọn tính tổng từ items (nếu không có thì dùng invoice.tong_tien)
  const totalFromItems = items.reduce((s, it) => s + (it.thanh_tien || 0), 0);

  return {
    invoice,
    items,
    total: invoice.tong_tien || totalFromItems,
  };
};

exports.create = async ({ ma_order, ma_ban, ma_kh, tong_tien, phuong_thuc }) => {
  const [result] = await db.query(
    'INSERT INTO hoa_don (ngay_lap, tong_tien, tinh_trang_thanh_toan, phuong_thuc, ma_order, ma_ban, ma_kh) VALUES (NOW(), ?, ?, ?, ?, ?, ?)',
    [tong_tien, 'Chưa thanh toán', phuong_thuc || null, ma_order || null, ma_ban || null, ma_kh || null]
  );
  return result.insertId;
};

// Thanh toán hóa đơn: cập nhật trạng thái hóa đơn, đánh dấu order và bàn tương ứng trong transaction
exports.pay = async (ma_hoa_don, { phuong_thuc }) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

  // Cập nhật hóa đơn
    await conn.query(
      'UPDATE hoa_don SET tinh_trang_thanh_toan = ?, phuong_thuc = ? WHERE ma_hoa_don = ?',
      ['Đã thanh toán', phuong_thuc || null, ma_hoa_don]
    );
  // ghi lại thời gian thanh toán
    await conn.query(
      'UPDATE hoa_don SET ngay_thanh_toan = NOW() WHERE ma_hoa_don = ?',
      [ma_hoa_don]
    );

  // Lấy order và bàn liên quan để cập nhật trạng thái
    const [rows] = await conn.query('SELECT ma_order, ma_ban FROM hoa_don WHERE ma_hoa_don = ?', [ma_hoa_don]);
    const invoice = rows[0];
    if (invoice && invoice.ma_order) {
      await conn.query('UPDATE `order` SET tinh_trang_order = ? WHERE ma_order = ?', ['Đã thanh toán', invoice.ma_order]);
    }
    if (invoice && invoice.ma_ban) {
  // Khi hóa đơn được thanh toán, giải phóng bàn và xóa thông tin khách/ghi chú
      await conn.query('UPDATE ban_an SET tinh_trang = ?, ma_kh = NULL, notes = NULL WHERE ma_ban = ?', ['Trống', invoice.ma_ban]);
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
