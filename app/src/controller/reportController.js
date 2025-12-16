const db = require('../config/db');
const { Parser } = require('json2csv');

// 📊 1️⃣ Báo cáo doanh thu theo ngày hoặc tháng
async function revenue(req, res, next) {
  try {
    const { period = 'day' } = req.query;
    let sql = '';

    // Gộp theo ngày hoặc theo tháng, sử dụng cột ngay_lap vì DB không có ngay_thanh_toan
    if (period === 'month') {
      sql = `
        SELECT 
          DATE_FORMAT(ngay_lap, '%Y-%m') AS period,
          SUM(tong_tien) AS doanh_thu
        FROM hoa_don
        WHERE tinh_trang_thanh_toan = 'Đã thanh toán'
        GROUP BY DATE_FORMAT(ngay_lap, '%Y-%m')
        ORDER BY period ASC
      `;
    } else {
      sql = `
        SELECT 
          DATE_FORMAT(ngay_lap, '%Y-%m-%d') AS period,
          SUM(tong_tien) AS doanh_thu
        FROM hoa_don
        WHERE tinh_trang_thanh_toan = 'Đã thanh toán'
        GROUP BY DATE_FORMAT(ngay_lap, '%Y-%m-%d')
        ORDER BY period ASC
      `;
    }

    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (err) {
    console.error('❌ Error in revenue():', err);
    res.status(500).json({ error: 'Server error while fetching revenue' });
  }
}

// 🍜 2️⃣ Báo cáo top món ăn bán chạy

async function topDishes(req, res, next) {
  try {
    const limit = parseInt(req.query.limit || '10', 10);
    const [rows] = await db.query(`
      SELECT 
        m.ma_mon AS ma_mon,
        m.ten_mon AS ten_mon,
        SUM(cto.soluong) AS total_sold
      FROM chi_tiet_order cto
      JOIN mon_an m ON cto.ma_mon = m.ma_mon
      GROUP BY m.ma_mon, m.ten_mon
      ORDER BY total_sold DESC
      LIMIT ?
    `, [limit]);
    res.json(rows);
  } catch (err) {
    console.error('❌ Error in topDishes():', err);
    res.status(500).json({ error: 'Server error while fetching top dishes' });
  }
}

// 📄 3️⃣ Xuất CSV cho báo cáo
async function exportCsv(req, res, next) {
  try {
    const { type = 'revenue' } = req.query;
    let data = [];

    if (type === 'top_dishes') {
      const [rows] = await db.query(`
        SELECT 
          m.ma_mon AS ma_mon,
          m.ten_mon AS ten_mon,
          SUM(cto.soluong) AS so_luong_ban
        FROM chi_tiet_order cto
        JOIN mon_an m ON cto.ma_mon = m.ma_mon
        GROUP BY m.ma_mon, m.ten_mon
        ORDER BY so_luong_ban DESC
      `);
      data = rows;
    } else {
      const [rows] = await db.query(`
        SELECT 
          DATE(ngay_lap) AS ngay,
          SUM(tong_tien) AS doanh_thu
        FROM hoa_don
        WHERE tinh_trang_thanh_toan = 'Đã thanh toán'
        GROUP BY DATE(ngay_lap)
        ORDER BY ngay ASC
      `);
      data = rows;
    }

    const parser = new Parser();
    const csv = parser.parse(data);
    res.header('Content-Type', 'text/csv');
    res.attachment(`${type}-${Date.now()}.csv`);
    res.send(csv);
  } catch (err) {
    console.error('❌ Error in exportCsv():', err);
    res.status(500).json({ error: 'Server error while exporting CSV' });
  }
}

module.exports = { revenue, topDishes, exportCsv };
