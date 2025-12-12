const jwt = require('jsonwebtoken');

const secret = process.env.JWT_SECRET || 'change_this_secret';

function sign(payload, opts) {
  return jwt.sign(payload, secret, opts || { expiresIn: '8h' });
}

function verifyToken(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' });
  const token = auth.split(' ')[1];
  try {
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

module.exports = { sign, verifyToken };
