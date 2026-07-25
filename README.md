# Peta Tempat Ibadah Kota Pekanbaru

Sistem pemetaan interaktif untuk tempat ibadah (Masjid, Gereja Protestan, Gereja
Katolik, Vihara, Klenteng, dan Pura) di Kota Pekanbaru. Dilengkapi peta publik
dengan filter & pencarian, serta panel admin untuk kelola data (CRUD).

Sudah terisi **51 data nyata** tempat ibadah di Pekanbaru (nama, alamat, dan
koordinat) yang tersebar di berbagai kecamatan, siap pakai tanpa perlu input
manual dari nol.

---

## ✨ Fitur

**Peta publik**
- Peta interaktif (Leaflet + OpenStreetMap, gratis, tanpa API key)
- Marker dikelompokkan otomatis (clustering) saat peta di-zoom out
- Ikon & warna berbeda untuk tiap jenis tempat ibadah
- Filter berdasarkan jenis tempat ibadah (checkbox, bisa multi-pilih)
- Filter berdasarkan kecamatan
- Pencarian nama/alamat secara real-time
- Deteksi lokasi pengguna (geolocation) + urutkan berdasarkan jarak terdekat
- Kartu daftar tempat ibadah yang selalu sinkron dengan tampilan peta
- Modal detail lengkap (alamat, jam operasional, kontak, deskripsi, tombol rute ke Google Maps)
- Responsif untuk mobile

**Panel admin** (`/admin.html`)
- Login dengan session (password di-hash dengan bcrypt, bukan disimpan polos)
- Tambah, ubah, dan hapus data tempat ibadah
- Peta kecil interaktif untuk menandai titik koordinat saat input data (klik peta langsung dapat lat/lng)
- Pencarian & tabel data
- Ganti password admin

**Backend**
- REST API lengkap (lihat bagian [API](#-dokumentasi-api) di bawah)
- Validasi input di server (jenis harus salah satu dari 6 kategori resmi, koordinat harus valid, dsb)
- Proteksi endpoint tambah/ubah/hapus (wajib login)

---

## 🛠️ Teknologi

| Bagian     | Teknologi |
|------------|-----------|
| Backend    | Node.js + Express |
| Database   | SQLite (bawaan Node.js — `node:sqlite`, **tanpa** perlu install database terpisah) |
| Autentikasi| express-session + bcryptjs |
| Peta       | Leaflet.js + Leaflet.markercluster + OpenStreetMap (di-*bundle* lokal di `public/vendor`, tidak butuh koneksi CDN) |
| Frontend   | HTML/CSS/JavaScript murni (tanpa framework/build step, mudah dipelajari & dimodifikasi) |

> **Kenapa bukan MySQL/Laravel?** Supaya proyek ini bisa langsung `npm install && npm run seed && npm start` tanpa perlu setek up server database terpisah (XAMPP/MySQL) atau Composer. Tapi kalau kampus/dosenmu mewajibkan MySQL, sudah disediakan **dump siap pakai** di `database/mysql/schema_dan_data.sql` — lihat bagian [Memakai MySQL](#-alternatif-memakai-mysql) di bawah.

---

## ✅ Prasyarat

- **Node.js versi 22.5 atau lebih baru** (dibutuhkan untuk modul `node:sqlite` bawaan).
  Cek versi: `node --version`
  Kalau versimu lebih lama, unduh versi terbaru di https://nodejs.org (pilih versi LTS).

---

## 🚀 Cara Menjalankan

```bash
# 1. Masuk ke folder project
cd tempat-ibadah-pekanbaru

# 2. Install dependency
npm install

# 3. Salin file konfigurasi environment
cp .env.example .env

# 4. Isi database dengan data awal (51 tempat ibadah + akun admin default)
npm run seed

# 5. Jalankan server
npm start
```

Lalu buka browser:
- Peta publik: **http://localhost:3000**
- Panel admin: **http://localhost:3000/admin.html**

**Akun admin default:** `admin` / `admin123`
⚠️ Segera ganti password ini lewat menu **Ganti Password** di panel admin setelah pertama kali login.

Untuk mode pengembangan (server otomatis restart saat file berubah):
```bash
npm run dev
```

---

## 📁 Struktur Folder

```
tempat-ibadah-pekanbaru/
├── server.js                      # Entry point Express (API + serve frontend)
├── package.json
├── .env.example                   # Contoh konfigurasi (salin jadi .env)
│
├── database/
│   ├── db.js                      # Koneksi SQLite + pembuatan skema tabel
│   ├── data-tempat-ibadah.js      # Data awal (51 tempat ibadah) — sumber tunggal data
│   ├── seed.js                    # Script pengisi database (npm run seed)
│   └── mysql/
│       ├── schema_dan_data.sql    # Dump siap-pakai untuk MySQL/MariaDB
│       └── generate-dump.js       # Script yang membuat file .sql di atas
│
├── routes/
│   ├── auth.js                    # Endpoint login/logout/ganti password
│   └── tempatIbadah.js            # Endpoint CRUD tempat ibadah
│
├── middleware/
│   └── requireAuth.js             # Proteksi endpoint admin (cek sesi login)
│
├── data/                          # Dibuat otomatis — file database SQLite ada di sini
│   └── tempat_ibadah.db
│
└── public/                        # Semua yang dilihat browser
    ├── index.html                 # Halaman peta publik
    ├── admin.html                 # Halaman panel admin
    ├── css/style.css              # Semua styling
    ├── js/
    │   ├── icons.js               # Konfigurasi warna & ikon per jenis (dipakai bersama)
    │   ├── map.js                 # Logika halaman peta publik
    │   └── admin.js                # Logika panel admin
    └── vendor/                    # Leaflet + plugin cluster (sudah termasuk, tanpa CDN)
```

---

## 📡 Dokumentasi API

Semua response berformat JSON. Endpoint yang butuh login ditandai 🔒.

| Method | Endpoint | Keterangan |
|--------|----------|------------|
| GET    | `/api/tempat-ibadah` | Daftar tempat ibadah. Query opsional: `jenis`, `kecamatan`, `search`, `lat`, `lng` (kalau `lat`/`lng` diisi, hasil disertai `jarak_km` & diurutkan dari terdekat) |
| GET    | `/api/tempat-ibadah/statistik` | Jumlah total & per jenis / per kecamatan |
| GET    | `/api/tempat-ibadah/kecamatan` | Daftar nama kecamatan yang unik (untuk dropdown filter) |
| GET    | `/api/tempat-ibadah/:id` | Detail satu tempat ibadah |
| POST   | `/api/tempat-ibadah` 🔒 | Tambah tempat ibadah baru |
| PUT    | `/api/tempat-ibadah/:id` 🔒 | Ubah data (bisa sebagian field saja) |
| DELETE | `/api/tempat-ibadah/:id` 🔒 | Hapus data |
| POST   | `/api/auth/login` | Body: `{ username, password }` |
| POST   | `/api/auth/logout` 🔒 | Keluar dari sesi |
| GET    | `/api/auth/me` 🔒 | Info akun yang sedang login |
| POST   | `/api/auth/ganti-password` 🔒 | Body: `{ password_lama, password_baru }` |

**Contoh field saat tambah/ubah data (`POST`/`PUT /api/tempat-ibadah`):**
```json
{
  "nama": "Masjid Al-Ikhlas",
  "jenis": "Masjid",
  "alamat": "Jl. Contoh No. 1",
  "kecamatan": "Tampan",
  "latitude": 0.4808896,
  "longitude": 101.3945838,
  "deskripsi": "Opsional",
  "kontak": "Opsional",
  "jam_operasional": "Opsional",
  "rating": 4.5
}
```
`jenis` wajib salah satu dari: `Masjid`, `Gereja Protestan`, `Gereja Katolik`, `Pura`, `Vihara`, `Klenteng`.

---

## 🗄️ Skema Database

Tabel **`tempat_ibadah`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INTEGER (PK) | |
| nama | TEXT | wajib |
| jenis | TEXT | wajib, salah satu dari 6 kategori resmi |
| alamat | TEXT | wajib |
| kecamatan | TEXT | opsional |
| latitude, longitude | REAL | wajib |
| deskripsi | TEXT | opsional |
| kontak | TEXT | opsional |
| jam_operasional | TEXT | opsional |
| rating | REAL | opsional (0–5) |
| foto_url | TEXT | opsional (belum dipakai di UI, siap dikembangkan) |
| created_at, updated_at | TEXT | otomatis |

Tabel **`admin_users`**: `id`, `username`, `password_hash` (bcrypt), `nama_lengkap`, `created_at`.

Sumber data awal ada satu tempat: `database/data-tempat-ibadah.js`. Kalau mau menambah/mengedit
data awal (bukan lewat panel admin, tapi langsung di kode), edit file itu lalu jalankan
`npm run seed` ulang.

---

## 🐬 Alternatif: memakai MySQL

Kalau tugas/proyekmu mengharuskan MySQL (misalnya dengan XAMPP/Laragon):

```bash
mysql -u root -p -e "CREATE DATABASE tempat_ibadah_pekanbaru;"
mysql -u root -p tempat_ibadah_pekanbaru < database/mysql/schema_dan_data.sql
```

File itu sudah diuji dan berisi skema tabel + seluruh 51 data + akun admin, siap
langsung dipakai (misalnya untuk keperluan laporan/tugas yang minta screenshot
phpMyAdmin). Server Node.js di proyek ini **tetap memakai SQLite** secara
default; dump MySQL ini disediakan sebagai referensi/alternatif database saja.
Kalau kamu ingin server Node-nya benar-benar terhubung ke MySQL (bukan cuma
dump-nya), kamu perlu mengganti isi `database/db.js` memakai driver seperti
`mysql2` — struktur query di `routes/` sengaja dibuat sederhana (SQL biasa)
supaya mudah diadaptasi.

---

## 🎨 Kustomisasi

- **Warna & ikon per jenis** → `public/js/icons.js` (objek `JENIS_CONFIG`)
- **Palet warna & tipografi keseluruhan** → variabel CSS di bagian atas `public/css/style.css` (`:root { ... }`)
- **Titik tengah/zoom awal peta** → konstanta `PUSAT_PEKANBARU` di `public/js/map.js` dan `public/js/admin.js`
- **Menambah kategori jenis tempat ibadah baru** → perlu diubah di 3 tempat: constraint `CHECK` di `database/db.js`, array `JENIS_VALID` di `routes/tempatIbadah.js`, dan `JENIS_CONFIG`/`JENIS_URUTAN` di `public/js/icons.js`

---

## ⚠️ Catatan Keamanan (untuk pemakaian nyata / produksi)

Proyek ini dibuat siap-pakai untuk pembelajaran/tugas. Kalau ingin dipakai publik secara nyata:
- Ganti `SESSION_SECRET` di `.env` dengan string acak yang panjang & rahasia
- Ganti password admin default
- Aktifkan `cookie.secure = true` di `server.js` kalau sudah pakai HTTPS
- Session saat ini disimpan di memori server (`express-session` default store) — cukup untuk skala kecil, tapi untuk trafik besar sebaiknya pakai store seperti Redis
- Pertimbangkan rate-limiting pada endpoint `/api/auth/login` untuk mencegah percobaan login bertubi-tubi

---

## 📊 Sumber Data

Nama, alamat, dan koordinat 51 tempat ibadah awal diambil dari data lokasi publik
(Google Places) per Juli 2026, lalu dirapikan. Data lapangan (jam operasional,
kontak, dll) bisa berubah sewaktu-waktu — silakan dikoreksi/dilengkapi lewat
panel admin.
