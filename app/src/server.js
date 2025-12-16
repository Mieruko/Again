require('dotenv').config();
const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const app = express();
const port = 9990;

// Bảo mật cơ bản & middleware
// Cấu hình Helmet CSP để cho phép tải các CDN tin cậy (ví dụ Chart.js)
const helmetOptions = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'https://cdn.jsdelivr.net'],
      styleSrc: ["'self'", 'https://cdn.jsdelivr.net', "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      connectSrc: ["'self'"],
    },
  },
};
app.use(helmet(helmetOptions));
app.use(cors());
app.use(morgan(process.env.LOG_FORMAT || 'dev'));

// Rate limiter
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_WINDOW_MS || '60000'), // 1 phút
  max: parseInt(process.env.RATE_MAX || '100'), // giới hạn mỗi IP trong cửa sổ thời gian
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Body parsers
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Public static files
app.use(express.static(path.join(__dirname, "../pages")));
app.use("/assets", express.static(path.join(__dirname, "../assets")));
// Đồng thời phục vụ website public (tùy chọn)
// Thư mục `public` nằm ở root của repo (cách app/src hai cấp)
app.use('/public', express.static(path.join(__dirname, '../../public')));
// Phục vụ dashboard public tại /dashboard để các trang như /dashboard/dat-ban.html hoạt động
app.use('/dashboard', express.static(path.join(__dirname, '../../public/dashboard')));
// Tiết lộ các thư mục con công cộng ở đường dẫn gốc để các liên kết tương đối trên /dashboard vẫn đúng
app.use('/css', express.static(path.join(__dirname, '../../public/css')));
app.use('/js', express.static(path.join(__dirname, '../../public/js')));
app.use('/img', express.static(path.join(__dirname, '../../public/img')));

// Nhập các router
const banAnRouter = require("./routes/banan");
const menuRouter = require("./routes/menu");
const orderRouter = require("./routes/order");
const loginRouter = require("./routes/login");
const bookingRouter = require('./routes/booking');
const nhanVienRouter = require('./routes/nhan-vien');
const khachHangRouter = require('./routes/khach-hang');
const authRouter = require('./routes/auth');
const reportRouter = require('./routes/report');

// Gắn các router (mount tại root)
app.use("/", banAnRouter);
app.use('/', loginRouter);
app.use("/", menuRouter);
app.use("/", orderRouter);
app.use('/', bookingRouter);
app.use('/api/nhan-vien', nhanVienRouter);
app.use('/api/khach-hang', khachHangRouter);
app.use('/api/auth', authRouter);
app.use('/api/report', reportRouter);

// Các router liên quan tới hóa đơn
const invoiceRouter = require('./routes/invoice');
app.use('/', invoiceRouter);

// Kiểm tra sức khỏe cơ bản
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Xử lý lỗi tập trung
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

// Thêm endpoint để lấy thông tin user hiện tại
app.get('/api/auth/current-user', (req, res) => {
  // Kiểm tra xem user đã login chưa (qua session hoặc token)
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Chưa đăng nhập' });
  }
  
  const userId = req.session.userId; // Hoặc req.session.user_id, tuỳ cách bạn đặt tên
  
  // Query database lấy thông tin user
  const query = `
    SELECT ma_nhan_vien, ten, username, chuc_vu, gioi_tinh, sdt, dia_chi
    FROM nhan_vien 
    WHERE ma_nhan_vien = ?
  `;


const session = require('express-session');

app.use(session({
  secret: 'your-secret-key-here', // Đổi thành key bí mật
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // Đổi thành true nếu dùng HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 giờ
  }
}));
  
  db.query(query, [userId], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Lỗi server' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy user' });
    }
    
    const user = results[0];
    
    // Trả về thông tin user (KHÔNG bao gồm password)
    res.json({
      ma_nhan_vien: user.ma_nhan_vien,
      ten: user.ten,
      username: user.username,
      chuc_vu: user.chuc_vu,
      gioi_tinh: user.gioi_tinh,
      sdt: user.sdt,
      dia_chi: user.dia_chi
    });
  });
});

// Chạy server
app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Server ĐÃ LẮNG NGHE: http://localhost:${port} - KHỞI ĐỘNG THÀNH CÔNG`);
  console.log(`   • App pages (admin): http://localhost:${port}/login.html`);
  console.log(`   • Public site: http://localhost:${port}/public/index.html`);
}).on('error', (err) => {
    // Rất quan trọng: Bắt lỗi nếu server không thể mở cổng
  console.error('LỖI KHỞI ĐỘNG SERVER:', err.message);
  
});
