// database/db.js
// Koneksi & skema database, menggunakan modul `node:sqlite` bawaan Node.js (>= 22.5).
// Tidak butuh native module tambahan (better-sqlite3, sqlite3, dsb) sehingga tidak perlu
// proses compile — cukup `npm install` lalu jalan.

const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const DB_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DB_DIR, 'tempat_ibadah.db');

// Pastikan folder data/ ada
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const db = new DatabaseSync(DB_PATH);

// Aktifkan foreign key & mode WAL supaya lebih tahan terhadap akses bersamaan
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

// ---------------------------------------------------------------------------
// SKEMA
// ---------------------------------------------------------------------------
db.exec(`
CREATE TABLE IF NOT EXISTS tempat_ibadah (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  nama              TEXT NOT NULL,
  jenis             TEXT NOT NULL CHECK (jenis IN (
                      'Masjid', 'Gereja Protestan', 'Gereja Katolik',
                      'Pura', 'Vihara', 'Klenteng'
                    )),
  alamat            TEXT NOT NULL,
  kecamatan         TEXT,
  latitude          REAL NOT NULL,
  longitude         REAL NOT NULL,
  deskripsi         TEXT,
  kontak            TEXT,
  jam_operasional   TEXT,
  rating            REAL,
  foto_url          TEXT,
  created_at        TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX IF NOT EXISTS idx_tempat_ibadah_jenis ON tempat_ibadah(jenis);
CREATE INDEX IF NOT EXISTS idx_tempat_ibadah_kecamatan ON tempat_ibadah(kecamatan);

CREATE TABLE IF NOT EXISTS admin_users (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  username        TEXT NOT NULL UNIQUE,
  password_hash   TEXT NOT NULL,
  nama_lengkap    TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- Trigger sederhana untuk auto-update kolom updated_at
CREATE TRIGGER IF NOT EXISTS trg_tempat_ibadah_updated_at
AFTER UPDATE ON tempat_ibadah
FOR EACH ROW
BEGIN
  UPDATE tempat_ibadah SET updated_at = datetime('now', 'localtime') WHERE id = OLD.id;
END;
`);

module.exports = db;
