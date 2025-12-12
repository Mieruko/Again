const nvModel = require('../models/nhanVienModel');
const bcrypt = require('bcrypt');
const auth = require('../middleware/auth');

async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    const user = await nvModel.getByUsername(username);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  // ký token
    const token = auth.sign({ ma_nhan_vien: user.ma_nhan_vien, username: user.username });
    res.json({ token, user: { ma_nhan_vien: user.ma_nhan_vien, ten: user.ten, username: user.username } });
  } catch (err) { next(err); }
}

module.exports = { login };
