// middleware/requireAuth.js
// Middleware sederhana: menolak request ke route admin (tambah/ubah/hapus data)
// jika belum login. Session diset lewat routes/auth.js.

function requireAuth(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  return res.status(401).json({ error: 'Belum login. Silakan login sebagai admin terlebih dahulu.' });
}

module.exports = requireAuth;
