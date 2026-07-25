// database/seed.js
// Jalankan dengan: npm run seed
// Mengisi tabel tempat_ibadah dengan data awal, dan membuat akun admin default.
// Aman dijalankan berkali-kali: data lama tempat_ibadah akan diganti dari awal,
// tapi akun admin yang sudah ada tidak akan ditimpa.

const bcrypt = require('bcryptjs');
const db = require('./db');
const dataAwal = require('./data-tempat-ibadah');

function seedTempatIbadah() {
  const hapus = db.prepare('DELETE FROM tempat_ibadah');
  hapus.run();
  // reset counter auto-increment supaya id mulai dari 1 lagi
  db.exec("DELETE FROM sqlite_sequence WHERE name = 'tempat_ibadah'");

  const insert = db.prepare(`
    INSERT INTO tempat_ibadah
      (nama, jenis, alamat, kecamatan, latitude, longitude, deskripsi, kontak, jam_operasional, rating)
    VALUES
      (@nama, @jenis, @alamat, @kecamatan, @latitude, @longitude, @deskripsi, @kontak, @jam_operasional, @rating)
  `);

  db.exec('BEGIN TRANSACTION');
  try {
    for (const row of dataAwal) insert.run(row);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  console.log(`✔ ${dataAwal.length} data tempat ibadah berhasil dimasukkan.`);
}

function seedAdmin() {
  const cekAdmin = db.prepare('SELECT id FROM admin_users WHERE username = ?').get('admin');
  if (cekAdmin) {
    console.log('✔ Akun admin "admin" sudah ada, dilewati.');
    return;
  }
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare(`
    INSERT INTO admin_users (username, password_hash, nama_lengkap)
    VALUES (?, ?, ?)
  `).run('admin', hash, 'Administrator');
  console.log('✔ Akun admin default dibuat -> username: admin | password: admin123');
  console.log('  PENTING: segera ganti password ini lewat halaman admin setelah login pertama.');
}

seedTempatIbadah();
seedAdmin();

// Ringkasan
const ringkasan = db.prepare('SELECT jenis, COUNT(*) as jumlah FROM tempat_ibadah GROUP BY jenis ORDER BY jumlah DESC').all();
console.log('\nRingkasan data per jenis:');
for (const r of ringkasan) console.log(`  - ${r.jenis}: ${r.jumlah}`);
console.log('\nSelesai. Database siap dipakai.');
