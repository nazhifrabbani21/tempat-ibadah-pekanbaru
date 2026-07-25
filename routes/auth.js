// routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../database/db');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ error: 'Username dan password wajib diisi.' });
  }

  const user = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username);
  if (!user) {
    return res.status(401).json({ error: 'Username atau password salah.' });
  }

  const cocok = bcrypt.compareSync(password, user.password_hash);
  if (!cocok) {
    return res.status(401).json({ error: 'Username atau password salah.' });
  }

  req.session.userId = user.id;
  req.session.username = user.username;

  res.json({
    success: true,
    user: { id: user.id, username: user.username, nama_lengkap: user.nama_lengkap },
  });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ success: true });
  });
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Belum login.' });
  }
  const user = db.prepare('SELECT id, username, nama_lengkap FROM admin_users WHERE id = ?').get(req.session.userId);
  if (!user) {
    return res.status(401).json({ error: 'Sesi tidak valid.' });
  }
  res.json({ user });
});

// POST /api/auth/ganti-password  (butuh login)
router.post('/ganti-password', requireAuth, (req, res) => {
  const { password_lama, password_baru } = req.body || {};
  if (!password_lama || !password_baru) {
    return res.status(400).json({ error: 'Password lama dan password baru wajib diisi.' });
  }
  if (password_baru.length < 6) {
    return res.status(400).json({ error: 'Password baru minimal 6 karakter.' });
  }

  const user = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(req.session.userId);
  const cocok = bcrypt.compareSync(password_lama, user.password_hash);
  if (!cocok) {
    return res.status(401).json({ error: 'Password lama tidak sesuai.' });
  }

  const hashBaru = bcrypt.hashSync(password_baru, 10);
  db.prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?').run(hashBaru, user.id);

  res.json({ success: true, message: 'Password berhasil diganti.' });
});

module.exports = router;
