const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'timedoor_secret_2024';

const signToken = (user) => {
  const id = user._id || user.id || user;
  return jwt.sign({ id: id.toString(), role: user.role }, JWT_SECRET, { expiresIn: '7d' });
};

const verifyToken = (token) => jwt.verify(token, JWT_SECRET);

// Prosedur middleware: memvalidasi Bearer token lalu menaruh data user di req.user.
const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token' });
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) return res.status(401).json({ message: 'Invalid token' });

    req.user = {
      id: user._id.toString(),
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      subjects: user.subjects,
      isActive: user.isActive,
    };
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Prosedur middleware: memastikan endpoint hanya dapat dipakai admin.
const adminOnly = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'No token' });
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  next();
};

module.exports = { adminOnly, auth, signToken, verifyToken };
