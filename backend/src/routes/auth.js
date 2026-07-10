const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { body, validationResult } = require('express-validator');
const { auth, signToken } = require('../middleware/auth');

// POST /api/auth/login
// Proses login: validasi input, cari user aktif, cocokkan password, lalu kirim token.
router.post('/login',
  body('email').notEmpty(),
  body('password').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const { email, password } = req.body;
      const user = await User.findActiveByEmail(email);
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      const token = signToken(user);
      res.json({ token, user });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// GET /api/auth/me
// Memverifikasi token dari header Authorization dan mengembalikan data user login.
router.get('/me', auth, (req, res) => res.json({ user: req.user }));

module.exports = router;
