require('dotenv').config();
const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const app = express();
const port = process.env.PORT || 3000;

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

// Chạy server
app.listen(port, () => {
  console.log(`🚀 Server đang chạy:`);
  console.log(`   • App pages (admin): http://localhost:${port}/login.html`);
  console.log(`   • Public site: http://localhost:${port}/public/index.html`);
});
