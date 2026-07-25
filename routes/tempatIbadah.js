// routes/tempatIbadah.js
const express = require('express');
const db = require('../database/db');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

const JENIS_VALID = ['Masjid', 'Gereja Protestan', 'Gereja Katolik', 'Pura', 'Vihara', 'Klenteng'];

// Rumus Haversine: menghitung jarak (km) antara dua titik koordinat di permukaan bumi
function hitungJarakKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // radius bumi dalam km
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function validasiInput(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  const wajib = (field) => !partial && (body[field] === undefined || body[field] === null || String(body[field]).trim() === '');

  if (wajib('nama')) errors.push('Nama wajib diisi.');
  if (body.nama !== undefined) data.nama = String(body.nama).trim();

  if (wajib('jenis')) errors.push('Jenis tempat ibadah wajib dipilih.');
  if (body.jenis !== undefined) {
    if (!JENIS_VALID.includes(body.jenis)) {
      errors.push(`Jenis harus salah satu dari: ${JENIS_VALID.join(', ')}.`);
    } else {
      data.jenis = body.jenis;
    }
  }

  if (wajib('alamat')) errors.push('Alamat wajib diisi.');
  if (body.alamat !== undefined) data.alamat = String(body.alamat).trim();

  if (wajib('latitude')) errors.push('Latitude wajib diisi.');
  if (body.latitude !== undefined) {
    const lat = Number(body.latitude);
    if (Number.isNaN(lat) || lat < -90 || lat > 90) errors.push('Latitude tidak valid (harus -90 s.d. 90).');
    else data.latitude = lat;
  }

  if (wajib('longitude')) errors.push('Longitude wajib diisi.');
  if (body.longitude !== undefined) {
    const lng = Number(body.longitude);
    if (Number.isNaN(lng) || lng < -180 || lng > 180) errors.push('Longitude tidak valid (harus -180 s.d. 180).');
    else data.longitude = lng;
  }

  if (body.kecamatan !== undefined) data.kecamatan = body.kecamatan ? String(body.kecamatan).trim() : null;
  if (body.deskripsi !== undefined) data.deskripsi = body.deskripsi ? String(body.deskripsi).trim() : null;
  if (body.kontak !== undefined) data.kontak = body.kontak ? String(body.kontak).trim() : null;
  if (body.jam_operasional !== undefined) data.jam_operasional = body.jam_operasional ? String(body.jam_operasional).trim() : null;
  if (body.foto_url !== undefined) data.foto_url = body.foto_url ? String(body.foto_url).trim() : null;

  if (body.rating !== undefined && body.rating !== null && body.rating !== '') {
    const r = Number(body.rating);
    if (Number.isNaN(r) || r < 0 || r > 5) errors.push('Rating harus angka 0 - 5.');
    else data.rating = r;
  } else if (body.rating !== undefined) {
    data.rating = null;
  }

  return { errors, data };
}

// ---------------------------------------------------------------------------
// GET /api/tempat-ibadah/statistik  (harus didefinisikan sebelum /:id)
// ---------------------------------------------------------------------------
router.get('/statistik', (req, res) => {
  const perJenis = db.prepare(`
    SELECT jenis, COUNT(*) as jumlah FROM tempat_ibadah GROUP BY jenis
  `).all();
  const total = db.prepare('SELECT COUNT(*) as jumlah FROM tempat_ibadah').get();
  const perKecamatan = db.prepare(`
    SELECT kecamatan, COUNT(*) as jumlah FROM tempat_ibadah
    WHERE kecamatan IS NOT NULL GROUP BY kecamatan ORDER BY jumlah DESC
  `).all();

  // Pastikan semua jenis muncul walau jumlahnya 0, supaya legenda di frontend konsisten
  const petaJenis = Object.fromEntries(JENIS_VALID.map((j) => [j, 0]));
  for (const row of perJenis) petaJenis[row.jenis] = row.jumlah;

  res.json({
    total: total.jumlah,
    per_jenis: petaJenis,
    per_kecamatan: perKecamatan,
  });
});

// ---------------------------------------------------------------------------
// GET /api/tempat-ibadah/kecamatan  (daftar kecamatan unik, untuk dropdown filter)
// ---------------------------------------------------------------------------
router.get('/kecamatan', (req, res) => {
  const rows = db.prepare(`
    SELECT DISTINCT kecamatan FROM tempat_ibadah
    WHERE kecamatan IS NOT NULL AND kecamatan != ''
    ORDER BY kecamatan ASC
  `).all();
  res.json(rows.map((r) => r.kecamatan));
});

// ---------------------------------------------------------------------------
// GET /api/tempat-ibadah  (list + filter + pencarian + jarak)
// Query params: jenis, kecamatan, search, lat, lng
// ---------------------------------------------------------------------------
router.get('/', (req, res) => {
  const { jenis, kecamatan, search, lat, lng } = req.query;

  let sql = 'SELECT * FROM tempat_ibadah WHERE 1=1';
  const params = [];

  if (jenis) {
    sql += ' AND jenis = ?';
    params.push(jenis);
  }
  if (kecamatan) {
    sql += ' AND kecamatan = ?';
    params.push(kecamatan);
  }
  if (search) {
    sql += ' AND (nama LIKE ? OR alamat LIKE ? OR kecamatan LIKE ?)';
    const kw = `%${search}%`;
    params.push(kw, kw, kw);
  }

  sql += ' ORDER BY nama ASC';

  let hasil = db.prepare(sql).all(...params);

  const userLat = parseFloat(lat);
  const userLng = parseFloat(lng);
  const punyaLokasi = !Number.isNaN(userLat) && !Number.isNaN(userLng);

  if (punyaLokasi) {
    hasil = hasil
      .map((t) => ({ ...t, jarak_km: Number(hitungJarakKm(userLat, userLng, t.latitude, t.longitude).toFixed(2)) }))
      .sort((a, b) => a.jarak_km - b.jarak_km);
  }

  res.json({ jumlah: hasil.length, data: hasil });
});

// ---------------------------------------------------------------------------
// GET /api/tempat-ibadah/:id
// ---------------------------------------------------------------------------
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID tidak valid.' });

  const item = db.prepare('SELECT * FROM tempat_ibadah WHERE id = ?').get(id);
  if (!item) return res.status(404).json({ error: 'Tempat ibadah tidak ditemukan.' });

  res.json(item);
});

// ---------------------------------------------------------------------------
// POST /api/tempat-ibadah   [admin]
// ---------------------------------------------------------------------------
router.post('/', requireAuth, (req, res) => {
  const { errors, data } = validasiInput(req.body || {});
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });

  const stmt = db.prepare(`
    INSERT INTO tempat_ibadah
      (nama, jenis, alamat, kecamatan, latitude, longitude, deskripsi, kontak, jam_operasional, rating, foto_url)
    VALUES
      (@nama, @jenis, @alamat, @kecamatan, @latitude, @longitude, @deskripsi, @kontak, @jam_operasional, @rating, @foto_url)
  `);

  const lengkap = {
    kecamatan: null, deskripsi: null, kontak: null, jam_operasional: null, rating: null, foto_url: null,
    ...data,
  };

  const info = stmt.run(lengkap);
  const baru = db.prepare('SELECT * FROM tempat_ibadah WHERE id = ?').get(info.lastInsertRowid);

  res.status(201).json(baru);
});

// ---------------------------------------------------------------------------
// PUT /api/tempat-ibadah/:id   [admin]
// ---------------------------------------------------------------------------
router.put('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID tidak valid.' });

  const ada = db.prepare('SELECT id FROM tempat_ibadah WHERE id = ?').get(id);
  if (!ada) return res.status(404).json({ error: 'Tempat ibadah tidak ditemukan.' });

  const { errors, data } = validasiInput(req.body || {}, { partial: true });
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });
  if (Object.keys(data).length === 0) return res.status(400).json({ error: 'Tidak ada data yang diubah.' });

  const kolom = Object.keys(data);
  const setClause = kolom.map((k) => `${k} = @${k}`).join(', ');
  db.prepare(`UPDATE tempat_ibadah SET ${setClause} WHERE id = @id`).run({ ...data, id });

  const hasil = db.prepare('SELECT * FROM tempat_ibadah WHERE id = ?').get(id);
  res.json(hasil);
});

// ---------------------------------------------------------------------------
// DELETE /api/tempat-ibadah/:id   [admin]
// ---------------------------------------------------------------------------
router.delete('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID tidak valid.' });

  const info = db.prepare('DELETE FROM tempat_ibadah WHERE id = ?').run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Tempat ibadah tidak ditemukan.' });

  res.json({ success: true });
});

module.exports = router;
