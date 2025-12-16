// ✅ config/db.js
const mysql = require('mysql2/promise');

// Read from env with sensible defaults
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306;
const DB_USER = process.env.DB_USER || process.env.USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || 'mot234567tam';
const DB_NAME = process.env.DB_NAME || 'com_hanoi';

const db = mysql.createPool({
  host: DB_HOST,
  port: DB_PORT,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Try a quick connection check so startup logs are clearer when DB is down
(async () => {
  try {
    const conn = await db.getConnection();
    await conn.ping();
    conn.release();
    console.log(`✅ Kết nối MySQL (Promise Pool) đã sẵn sàng! host=${DB_HOST} port=${DB_PORT} user=${DB_USER} database=${DB_NAME}`);
  } catch (err) {
    console.error('❌ Không thể kết nối MySQL — kiểm tra MySQL server, host/port và credentials.');
    console.error(`   host=${DB_HOST} port=${DB_PORT} user=${DB_USER} database=${DB_NAME}`);
    console.error(err);
  }
})();

module.exports = db;
