const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Oturum bulunamadı' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user || !user.active) return res.status(401).json({ message: 'Kullanıcı geçersiz' });

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Oturum süresi dolmuş veya geçersiz' });
  }
};
