// server.js
// Entry point aplikasi: menjalankan REST API + menyajikan frontend statis (public/).

require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const authRoutes = require('./routes/auth');
const tempatIbadahRoutes = require('./routes/tempatIbadah');

const app = express();
const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || 'ganti-secret-ini-di-file-env-untuk-produksi';

app.disable('x-powered-by');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 8, // 8 jam
    sameSite: 'lax',
  },
}));

// --- API routes ---
app.use('/api/auth', authRoutes);
app.use('/api/tempat-ibadah', tempatIbadahRoutes);

app.get('/api', (req, res) => {
  res.json({ nama: 'API Pemetaan Tempat Ibadah Kota Pekanbaru', status: 'aktif' });
});

// --- Frontend statis ---
app.use(express.static(path.join(__dirname, 'public')));

// Fallback 404 untuk endpoint API yang tidak dikenal
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
});

// Error handler terakhir
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
});

app.listen(PORT, () => {
  console.log('====================================================');
  console.log('  Peta Tempat Ibadah Kota Pekanbaru');
  console.log(`  Server berjalan di: http://localhost:${PORT}`);
  console.log(`  Panel admin di    : http://localhost:${PORT}/admin.html`);
  console.log('====================================================');
});
