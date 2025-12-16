const jwt = require('jsonwebtoken');

const secret = process.env.JWT_SECRET || 'change_this_secret';

function sign(payload, opts) {
  return jwt.sign(payload, secret, opts || { expiresIn: '8h' });
}

function verifyToken(req, res, next) {
  // --- VỊ TRÍ 1: BẮT ĐẦU ---
  console.log('Middleware: [1] Bắt đầu kiểm tra Token.'); 
  
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    console.log('Middleware: [X-1] Thiếu Token. Trả về 401.');
    return res.status(401).json({ message: 'Unauthorized' });
  }
  const token = auth.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    
    // --- VỊ TRÍ 2: THÀNH CÔNG (Trước khi gọi next()) ---
    console.log('Middleware: [2] Xác thực thành công. Chuyển sang Controller.'); 
    next(); 
  } catch (err) {
    // --- VỊ TRÍ 3: THẤT BẠI ---
    console.error('Middleware: [X-2] Token bị lỗi:', err.message); 
    return res.status(401).json({ message: 'Invalid token' });
  }
}

module.exports = { sign, verifyToken };