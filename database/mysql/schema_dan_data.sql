-- =====================================================================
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
  ('Masjid Raya Pekanbaru', 'Masjid', 'Jl. Senapelan No.128, Kp. Dalam, Senapelan', 'Senapelan', 0.5379121, 101.4421535, 'Masjid tertua di Pekanbaru, berdiri di kawasan bersejarah dekat kompleks makam Marhum Pekan.', '+62 812-7528-661', 'Buka 24 jam', 4.7),
  ('Masjid Raya An-Nur', 'Masjid', 'Jl. Hangtuah, Sumahilang, Pekanbaru Kota', 'Pekanbaru Kota', 0.526543, 101.4516096, 'Masjid Agung Provinsi Riau dan salah satu masjid terbesar di Pekanbaru, dibangun 1963-1968 dengan gaya arsitektur yang mengingatkan pada Taj Mahal.', NULL, 'Buka 24 jam', 4.8),
  ('Masjid Nurul Huda Panam', 'Masjid', 'Jl. HR. Soebrantas, Tobek Godang, Tampan', 'Tampan', 0.4644859, 101.3971262, 'Masjid strategis di jantung kawasan Panam, mudah dijangkau warga maupun pendatang.', NULL, '05:00 - 21:00', 4.7),
  ('Masjid Al-Fitrah', 'Masjid', 'Jl. HR. Soebrantas, Sialang Munggu, Tampan', 'Tampan', 0.4638159, 101.3902805, 'Masjid ber-AC di jalan utama Panam, dekat beberapa rumah sakit dan pusat kuliner.', '+62 812-6830-680', '04:00 - 21:15', 4.7),
  ('Masjid Al-Hidayah Tampan', 'Masjid', 'Jl. SM Amin Arengka 2 No.58, Simpang Baru, Tampan', 'Tampan', 0.4808896, 101.3945838, 'Masjid lingkungan yang bersih dan nyaman di kawasan Simpang Baru.', NULL, 'Buka 24 jam', 4.6),
  ('Masjid Abu Ad-Darda'' Ash-Shohabiy', 'Masjid', 'Jl. Merak Sakti, Simpang Baru, Tampan', 'Tampan', 0.4659998, 101.3871595, 'Masjid besar bernuansa Timur Tengah dengan kompleks pendidikan Islam (TPQ/tahfidz) di dalamnya.', NULL, 'Buka 24 jam', 4.8),
  ('Masjid Jami'' Al-Badr', 'Masjid', 'Jl. Berdikari, Umban Sari, Rumbai', 'Rumbai', 0.5658932, 101.4315739, 'Salah satu masjid sunnah terbesar di Rumbai dengan fasilitas lengkap termasuk akses difabel.', NULL, 'Buka 24 jam', 4.9),
  ('Masjid Da''wah Rumbai Pesisir', 'Masjid', 'Jl. Paus, Lembah Damai, Rumbai', 'Rumbai', 0.5705705, 101.444996, 'Masjid dengan halaman parkir luas, ramah bagi musafir yang singgah.', NULL, 'Buka 24 jam', 4.8),
  ('Masjid Al-Ittihad Rumbai', 'Masjid', 'Komplek PT Pertamina Hulu Rokan, Lembah Damai, Rumbai', 'Rumbai', 0.5740006, 101.4368648, 'Masjid di lingkungan komplek Pertamina, dikelilingi area hijau, aktif dengan kajian rutin.', NULL, 'Buka 24 jam', 4.8),
  ('Masjid Ibadurrahman', 'Masjid', 'Kel. Rumbai Bukit, Rumbai Barat', 'Rumbai Barat', 0.6054325, 101.4309818, 'Masjid dengan halaman luas, sering jadi tempat istirahat pengendara yang melintas.', NULL, 'Buka 24 jam', 4.8),
  ('Masjid Nurul Yaqin', 'Masjid', 'Jl. Hangtuah No.2, Rejosari, Tenayan Raya', 'Tenayan Raya', 0.5245603, 101.4682825, 'Masjid di jalan utama kawasan Kulim, ber-AC dengan kegiatan kajian keagamaan rutin.', NULL, '04:00 - 21:15', 4.7),
  ('Masjid Ar-Rahman', 'Masjid', 'Gg. Mesjid, Rejosari, Tenayan Raya', 'Tenayan Raya', 0.5199126, 101.4709024, 'Masjid warga RW 03 Kelurahan Rejosari dengan kajian rutin tiap pekan.', NULL, 'Buka 24 jam', 4.9),
  ('Masjid Paripurna Amaliyah', 'Masjid', 'Jl. Hangtuah Ujung No.271, Bencah Lesung, Tenayan Raya', 'Tenayan Raya', 0.5080054, 101.4962824, 'Masjid dengan fasilitas madrasah dan kegiatan tahfidz Al-Qur''an aktif.', '+62 812-6852-3303', 'Buka 24 jam', 4.7),
  ('Masjid Nurul Hasanah', 'Masjid', 'Kel. Rejosari, Tenayan Raya', 'Tenayan Raya', 0.5217425, 101.4721235, 'Masjid paripurna dengan lingkungan tenang dan jamaah yang cukup ramai.', NULL, '04:30 - 21:00', 4.7),
  ('Masjid Islamiyah', 'Masjid', 'Kel. Wonorejo, Marpoyan Damai', 'Marpoyan Damai', 0.5047036, 101.4514077, 'Masjid modern hasil renovasi dengan interior serba putih, berdekatan dengan SPBU Sudirman.', NULL, 'Buka 24 jam', 4.9),
  ('Masjid Ibadah', 'Masjid', 'Jl. Kereta Api No.48, Tangkerang Tengah, Marpoyan Damai', 'Marpoyan Damai', 0.5001689, 101.4467813, 'Masjid dua lantai di tengah permukiman padat penduduk, ikon kawasan Marpoyan.', NULL, 'Buka 24 jam', 4.7),
  ('Masjid Fatimah', 'Masjid', 'Jl. Subayang No.A17, Tengkerang Barat, Marpoyan Damai', 'Marpoyan Damai', 0.5029694, 101.4410192, 'Masjid nyaman di kompleks perumahan, sering dipakai untuk salat Jumat warga sekitar.', NULL, 'Buka 24 jam', 4.8),
  ('Masjid Siti Maryam', 'Masjid', 'Jl. Pinang No.46, Wonorejo, Marpoyan Damai', 'Marpoyan Damai', 0.5032236, 101.4494641, 'Masjid bersih dan terang dengan parkir luas, dekat kawasan Jl. Pinang.', NULL, 'Buka 24 jam', 4.6),
  ('Masjid Al-Ikhlas Sukajadi', 'Masjid', 'Jl. KH. Ahmad Dahlan No.36, Sukajadi', 'Sukajadi', 0.5209646, 101.4387994, 'Masjid yang selalu ramai jamaah di Jalan KH. Ahmad Dahlan.', NULL, '05:00 - 21:00', 4.6),
  ('Masjid Al-Jami''ah UIN Suska', 'Masjid', 'Jl. Balam Ujung, Kp. Melayu, Sukajadi', 'Sukajadi', 0.509761, 101.4375028, 'Masjid kampus dengan interior terbuka tanpa dinding samping sehingga sejuk alami.', '+62 812-7554-3424', 'Buka 24 jam', 4.4),
  ('Masjid Amal Ikhlas', 'Masjid', 'Jl. Teratai, Sukajadi', 'Sukajadi', 0.5178561, 101.4403637, 'Masjid lingkungan yang sejuk ber-AC di kawasan Jalan Teratai/Durian Ujung.', NULL, '05:00 - 21:00', 4.7),
  ('Masjid Rahmat', 'Masjid', 'Jl. Rahmat, Kp. Tengah, Sukajadi', 'Sukajadi', 0.510942, 101.4431224, 'Masjid dengan kajian subuh rutin dan kegiatan i''tikaf saat Ramadan.', '+62 821-7067-3993', 'Buka 24 jam', 4.7),
  ('Masjid Nurul Islam', 'Masjid', 'Jl. Kakap, Tengkerang Selatan, Bukit Raya', 'Bukit Raya', 0.4964663, 101.4621828, 'Masjid warga di Jalan Kakap yang aktif menyalurkan bantuan untuk anak yatim.', NULL, '05:00 - 21:00', 4.6),
  ('Masjid Al-Amin', 'Masjid', 'Kel. Tangkerang Labuai, Bukit Raya', 'Bukit Raya', 0.4765838, 101.47273, 'Masjid bergaya gerbang unik berdekatan dengan kompleks perumahan Bali Pavilion.', NULL, '05:00 - 21:00', 4.6),
  ('Masjid Raya Nurussalam', 'Masjid', 'Jl. Taman Sari No.50, Tengkerang Selatan, Bukit Raya', 'Bukit Raya', 0.4893806, 101.4577938, 'Masjid raya kawasan Bukit Raya, biasa dipakai salat Jumat oleh warga sekitar.', NULL, 'Buka 24 jam', 4.7),
  ('Masjid Raudhatul Amilin', 'Masjid', 'Jl. Kapling Amilin, Tengkerang Utara, Bukit Raya', 'Bukit Raya', 0.5006432, 101.462869, 'Salah satu masjid besar di Bukit Raya dengan suasana sejuk dan asri.', NULL, '04:30 - 21:00', 4.8),
  ('Masjid Al-Mujahidin', 'Masjid', 'Jl. Perwira, Labuh Baru Timur, Payung Sekaki', 'Payung Sekaki', 0.5231532, 101.4239889, 'Masjid paripurna Kecamatan Payung Sekaki, mampu menampung ratusan jamaah.', '+62 852-6555-72552', 'Buka 24 jam', 4.7),
  ('Masjid Al-Hidayah Payung Sekaki', 'Masjid', 'Kel. Labuh Baru Timur, Payung Sekaki', 'Payung Sekaki', 0.5138005, 101.4278433, 'Masjid bersejarah bagi warga Meranti dengan menara kembar yang khas di malam hari.', NULL, '04:00 - 21:00', 4.6),
  ('Masjid Paripurna Ikhlas', 'Masjid', 'Jl. Ikhlas No.28A, Labuh Baru Timur, Payung Sekaki', 'Payung Sekaki', 0.508513, 101.4295417, 'Masjid yang telah direnovasi total dengan wajah baru bernama Ikhlas Paripurna.', NULL, 'Buka 24 jam', 4.8),
  ('Masjid Raudhatul Jannah', 'Masjid', 'Jl. Tuanku Tambusai, Labuh Baru Timur, Payung Sekaki', 'Payung Sekaki', 0.50382, 101.4252267, 'Pusat kajian Islam yang cukup dikenal di Pekanbaru, kerap mengundang penceramah dari luar kota, dengan fasilitas ambulans komunitas.', NULL, 'Buka 24 jam', 4.9),
  ('GBI BICC Rayon 11', 'Gereja Protestan', 'Jl. Tuanku Tambusai, Wonorejo, Sukajadi', 'Sukajadi', 0.5092429, 101.4469606, 'Jemaat Gereja Bethany Indonesia Church Center rayon 11.', '+62 812-1157-5575', 'Sel-Jum 08:00-16:00, Sab 08:00-21:00, Min 07:00-21:00', 4.8),
  ('GPIB Jemaat Immanuel Pekanbaru', 'Gereja Protestan', 'Jl. Sumatera No.21-23, Simpang Empat, Pekanbaru Kota', 'Pekanbaru Kota', 0.513137, 101.4494689, 'Gereja Protestan di Indonesia bagian Barat, salah satu gereja tertua di pusat kota.', '+62 761 21180', 'Sel-Sab 08:30-16:30', 4.9),
  ('GBI Hosana', 'Gereja Protestan', 'Jl. Kereta Api No.90, Tangkerang Tengah, Marpoyan Damai', 'Marpoyan Damai', 0.4978476, 101.4485417, 'Gereja Bethel Indonesia jemaat Hosana dengan akses yang mudah dijangkau.', NULL, 'Buka 24 jam', 4.9),
  ('HKBP Sukajadi', 'Gereja Protestan', 'Jl. KH. Ahmad Dahlan No.80, Kp. Melayu, Sukajadi', 'Sukajadi', 0.515105, 101.4375229, 'Huria Kristen Batak Protestan cabang Sukajadi, salah satu gereja HKBP tertua di Pekanbaru.', '+62 761 21822', 'Buka 24 jam', 4.7),
  ('GMS Pekanbaru', 'Gereja Protestan', 'Jl. Riau Gg. Harapan II No.1, Air Hitam, Payung Sekaki', 'Payung Sekaki', 0.5344093, 101.4232986, 'Gereja Mawar Sharon Pekanbaru dengan komunitas jemaat yang cukup besar.', '+62 852-8566-5553', 'Sel-Jum 09:00-16:30, Sab 12:00-16:30, Min 08:30-20:30', 4.9),
  ('HKBP Pekanbaru', 'Gereja Protestan', 'Jl. Hangtuah No.36, Sumahilang, Pekanbaru Kota', 'Pekanbaru Kota', 0.5248151, 101.4500308, 'Huria Kristen Batak Protestan pusat kota, gedung ibadah luas dengan area parkir besar.', '+62 851-8247-1017', 'Sen-Sab 08:30-16:00, Min 07:00-19:00', 4.6),
  ('Gekari Maranatha Pekanbaru', 'Gereja Protestan', 'Kel. Labuh Baru Timur, Payung Sekaki', 'Payung Sekaki', 0.5095067, 101.4263784, 'Gereja Kerasulan Baru Indonesia jemaat Maranatha.', '+62 813-7100-6622', '09:00 - 22:00 setiap hari', 4.8),
  ('Gereja Katolik Santa Maria Fatima', 'Gereja Katolik', 'Jl. Jend. Ahmad Yani No.48, Pulau Karam, Sukajadi', 'Sukajadi', 0.5276672, 101.4421028, 'Gereja Katolik dengan misa harian dan beberapa jadwal misa akhir pekan.', '+62 823-6448-6245', 'Misa harian 06:00 & 18:30, Min 06:30/08:30/11:00/17:00', 4.8),
  ('Gereja Katolik Santo Paulus Labuh Baru', 'Gereja Katolik', 'Jl. Soekarno-Hatta No.10, Labuh Baru Barat, Payung Sekaki', 'Payung Sekaki', 0.519129, 101.4192928, 'Gereja Katolik terbesar kedua di Pekanbaru dengan area parkir luas.', '+62 761 587497', 'Sen-Sab 08:00-12:00 & 13:00-17:00, Min misa 07:00 & 17:00', 4.8),
  ('Gereja Katolik Santo Yohanes Don Bosco', 'Gereja Katolik', 'Jl. Gereja No.1, Tobek Godang, Tampan', 'Tampan', 0.4734437, 101.3951421, 'Gereja Katolik di kawasan Tampan dengan jadwal misa Minggu pagi.', NULL, 'Misa Minggu 09:00-10:30', 4.7),
  ('Vihara Dharma Loka', 'Vihara', 'Jl. Dr. Leimena No.41, Sago, Senapelan', 'Senapelan', 0.5347275, 101.4444928, 'Vihara di kawasan Pecinan (Kampung Tionghoa) Pekanbaru, dekat pusat kuliner.', '+62 761 848056', 'Setiap hari', 4.6),
  ('Vihara Dhamma Metta Arama', 'Vihara', 'Jl. Riau Ujung/Jl. Karya Maju, Air Hitam, Payung Sekaki', 'Payung Sekaki', 0.5287337, 101.4103135, 'Vihara Buddhis aliran Theravada dengan arsitektur perpaduan Melayu-Thailand dan kolam besar di halamannya.', NULL, '07:30 - 20:00', 4.3),
  ('Vihara Dhammaguna Buddhis Centre', 'Vihara', 'Komplek Puri Nangkasari, Jl. Tuanku Tambusai No.6, Tengkerang Barat, Marpoyan Damai', 'Marpoyan Damai', 0.5002273, 101.4231979, 'Pusat kegiatan Buddhis berskala menengah dengan suasana yang tenang.', NULL, 'Kebaktian Minggu 17:30', 4.9),
  ('Vihara Pubba Mangala Arama', 'Vihara', 'Jl. Dharma Bakti, Bandar Raya, Payung Sekaki', 'Payung Sekaki', 0.5187637, 101.3881747, 'Vihara Theravada bergaya arsitektur Thailand, cocok untuk meditasi dan ketenangan batin.', NULL, 'Setiap hari', 4.9),
  ('Vihara Maitreya (Pusdiklat Bumi Suci Maitreya)', 'Vihara', 'Kel. Tampan, Payung Sekaki', 'Payung Sekaki', 0.5376664, 101.406759, 'Vihara Maitreya terbesar di Pekanbaru, memiliki aula ibadah luas dan kantin vegetarian.', '+62 823-8579-6850', '08:00 - 20:00 setiap hari', 4.9),
  ('Vihara Vimala Virya (Buddhayana)', 'Vihara', 'Jl. Lokomotif No.18-20, Tanjung Rhu, Lima Puluh', 'Lima Puluh', 0.5379262, 101.4674561, 'Vihara aliran Buddhayana dengan kebaktian harian dan perpustakaan buku-buku Buddhis.', NULL, '08:00 - 22:30 setiap hari', 4.7),
  ('Klenteng Dewi Samudera Sakti', 'Klenteng', 'Kel. Meranti Pandak, Rumbai', 'Rumbai', 0.5469984, 101.4559467, 'Klenteng bagi Dewi Mazu (Dewi Laut), populer dikenal warga sebagai Klenteng Macho.', NULL, '08:30 - 20:00 setiap hari', 4.6),
  ('Klenteng Tridharma Dewi Sakti', 'Klenteng', 'Jl. Karya Indah, Air Hitam, Payung Sekaki', 'Payung Sekaki', 0.5345273, 101.4061015, 'Salah satu dari lima klenteng besar dan populer di Pekanbaru, tempat pemujaan Dewi Nu Wa.', '+62 813-6044-4566', 'Setiap hari', 4.2),
  ('Klenteng Dewi Kwan Im (Jundul Lama)', 'Klenteng', 'Kel. Sekip, Lima Puluh', 'Lima Puluh', 0.5294231, 101.4683897, 'Klenteng untuk pemujaan Dewi Kwan Im (Dewi Welas Asih), berdiri sejak era 1990-an.', NULL, '06:45 - 20:00 setiap hari', 4.7),
  ('Klenteng Pi Li Gong', 'Klenteng', 'Jl. Kampar No.47, Sekip, Lima Puluh', 'Lima Puluh', 0.5337458, 101.4602082, 'Klenteng kecil di kawasan Sekip, Lima Puluh.', NULL, '08:00 - 19:30 setiap hari', 5),
  ('Pura Agung Jagat Natha', 'Pura', 'Kel. Sidomulyo Timur, Marpoyan Damai', 'Marpoyan Damai', 0.473601, 101.4492201, 'Satu-satunya pura besar bergaya Bali di Pekanbaru, terlihat dari udara saat pesawat lepas landas dari Bandara SSK II. Area sembahyang utama di balik gerbang kedua, pengunjung diminta izin sebelum masuk.', '+62 761 7046407', 'Buka 24 jam', 4.7);

-- ---------------------------------------------------------------------
-- Akun admin default -> username: admin | password: admin123
-- PENTING: segera ganti password ini melalui panel admin setelah login pertama.
-- ---------------------------------------------------------------------
INSERT INTO admin_users (username, password_hash, nama_lengkap)
VALUES ('admin', '$2b$10$41iwNfqqboFbrqmU3H0l6ellXM0eqB2Z.z/kuIo/mCTLWkw/8GY4S', 'Administrator');
