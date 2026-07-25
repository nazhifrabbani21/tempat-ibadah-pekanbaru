// database/mysql/generate-dump.js
// Menghasilkan file schema_dan_data.sql (kompatibel MySQL 8 / MariaDB) dari
// data seed yang sama dipakai versi SQLite (../data-tempat-ibadah.js), supaya
// kedua versi database selalu konsisten. Jalankan: node database/mysql/generate-dump.js
//
// Catatan: password default akun admin di dump ini adalah hash bcrypt dari "admin123",
// sama seperti versi SQLite.

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const data = require('../data-tempat-ibadah');

function sqlStr(val) {
  if (val === null || val === undefined || val === '') return 'NULL';
  return `'` + String(val).replace(/\\/g, '\\\\').replace(/'/g, "''") + `'`;
}
function sqlNum(val) {
  return (val === null || val === undefined) ? 'NULL' : Number(val);
}

const hashAdmin = bcrypt.hashSync('admin123', 10);

const header = `-- =====================================================================
-- Peta Tempat Ibadah Kota Pekanbaru — dump MySQL / MariaDB
-- Versi alternatif dari database SQLite bawaan (database/data/tempat_ibadah.db)
-- untuk yang perlu menjalankan proyek ini di atas MySQL (mis. XAMPP/Laragon).
--
-- Cara pakai (contoh phpMyAdmin atau CLI):
--   mysql -u root -p -e "CREATE DATABASE tempat_ibadah_pekanbaru;"
--   mysql -u root -p tempat_ibadah_pekanbaru < schema_dan_data.sql
--
-- File ini dibuat otomatis dari database/data-tempat-ibadah.js — jangan diedit manual,
-- edit sumbernya lalu jalankan ulang: node database/mysql/generate-dump.js
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS tempat_ibadah;
DROP TABLE IF EXISTS admin_users;

CREATE TABLE tempat_ibadah (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  nama              VARCHAR(255) NOT NULL,
  jenis             ENUM('Masjid','Gereja Protestan','Gereja Katolik','Pura','Vihara','Klenteng') NOT NULL,
  alamat            VARCHAR(500) NOT NULL,
  kecamatan         VARCHAR(100),
  latitude          DECIMAL(10,7) NOT NULL,
  longitude         DECIMAL(10,7) NOT NULL,
  deskripsi         TEXT,
  kontak            VARCHAR(50),
  jam_operasional   VARCHAR(255),
  rating            DECIMAL(2,1),
  foto_url          VARCHAR(500),
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_jenis (jenis),
  INDEX idx_kecamatan (kecamatan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE admin_users (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  username        VARCHAR(100) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  nama_lengkap    VARCHAR(255),
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------
-- Data tempat ibadah
-- ---------------------------------------------------------------------
INSERT INTO tempat_ibadah
  (nama, jenis, alamat, kecamatan, latitude, longitude, deskripsi, kontak, jam_operasional, rating)
VALUES
`;

const baris = data.map((t) => {
  return `  (${sqlStr(t.nama)}, ${sqlStr(t.jenis)}, ${sqlStr(t.alamat)}, ${sqlStr(t.kecamatan)}, ${t.latitude}, ${t.longitude}, ${sqlStr(t.deskripsi)}, ${sqlStr(t.kontak)}, ${sqlStr(t.jam_operasional)}, ${sqlNum(t.rating)})`;
});

const footer = `

-- ---------------------------------------------------------------------
-- Akun admin default -> username: admin | password: admin123
-- PENTING: segera ganti password ini melalui panel admin setelah login pertama.
-- ---------------------------------------------------------------------
INSERT INTO admin_users (username, password_hash, nama_lengkap)
VALUES ('admin', '${hashAdmin}', 'Administrator');
`;

const isi = header + baris.join(',\n') + ';' + footer;

fs.writeFileSync(path.join(__dirname, 'schema_dan_data.sql'), isi, 'utf8');
console.log(`✔ database/mysql/schema_dan_data.sql dibuat (${data.length} baris data tempat ibadah).`);
