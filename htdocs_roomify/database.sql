-- ===================================================================
-- Roomify - Kontrakan Herachan
-- File: database.sql
-- Database Schema & Data Awal Siap Import di phpMyAdmin (XAMPP)
-- ===================================================================

CREATE DATABASE IF NOT EXISTS `roomify_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `roomify_db`;

-- --------------------------------------------------------
-- Tabel: users
-- Role: owner (Pemilik Herachan) dan tenant (Penyewa)
-- Akun penyewa hanya bisa didaftarkan oleh Pemilik
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(120) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('owner', 'tenant') NOT NULL DEFAULT 'tenant',
  `phone` VARCHAR(20) NOT NULL,
  `unit_id` INT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Tabel: units
-- 15 Unit Kontrakan di 3 Lokasi (RT 015, RT 001, RT 011)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `units` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `location` ENUM('RT 015', 'RT 001', 'RT 011') NOT NULL,
  `floor_type` VARCHAR(50) NOT NULL DEFAULT '1 Lantai',
  `price` INT NOT NULL DEFAULT 1800000,
  `status` ENUM('tersedia', 'terisi') NOT NULL DEFAULT 'tersedia',
  `tenant_name` VARCHAR(100) NULL,
  `tenant_phone` VARCHAR(20) NULL,
  `due_day` INT NOT NULL DEFAULT 3,
  `facilities` TEXT NULL,
  `image` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `electricity_type` VARCHAR(50) DEFAULT 'Token Listrik 1300W',
  `water_type` VARCHAR(50) DEFAULT 'Air Bersih Jetpump / PAM',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Tabel: payments
-- Tagihan bulanan per unit & periode (Jatuh tempo tgl 3 tiap bulan)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `payments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `unit_id` INT NOT NULL,
  `user_id` INT NULL,
  `period` VARCHAR(20) NOT NULL, -- Format: YYYY-MM contoh 2026-10
  `amount` INT NOT NULL,
  `status` ENUM('belum_bayar', 'menunggu_verifikasi', 'lunas') NOT NULL DEFAULT 'belum_bayar',
  `payment_date` DATE NULL,
  `proof_note` TEXT NULL,
  `proof_image` VARCHAR(255) NULL,
  `verified_at` DATETIME NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_unit_period` (`unit_id`, `period`),
  FOREIGN KEY (`unit_id`) REFERENCES `units`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Tabel: reports
-- Laporan kerusakan dari penyewa
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `reports` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `reporter_name` VARCHAR(100) NOT NULL,
  `reporter_phone` VARCHAR(20) NOT NULL,
  `unit_name` VARCHAR(100) NOT NULL,
  `type` ENUM('Air', 'Listrik', 'Kunci', 'Lainnya') NOT NULL DEFAULT 'Air',
  `description` TEXT NOT NULL,
  `status` ENUM('Menunggu', 'Sedang Diproses', 'Selesai') NOT NULL DEFAULT 'Menunggu',
  `admin_note` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Tabel: inquiries
-- Pesan tanya ketersediaan unit dari calon penyewa / tamu
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `inquiries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `email` VARCHAR(120) NULL,
  `unit_interest` VARCHAR(100) NOT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('belum_dibalas', 'sudah_dibalas') DEFAULT 'belum_dibalas',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- DATA CONTOH: 15 UNIT KONTRAKAN HERACHAN
-- RT 015: 6 Unit (Tingkat 2 Lantai: Lantai Atas No.1-3, Lantai Bawah No.1-3) -> Gambar Sama
-- RT 001: 6 Unit (Mandiri / Beda-beda bentuk dan fasad) -> Gambar Masing-masing
-- RT 011: 3 Unit (Deret Pintu 1-3) -> Gambar Kontrakan 3 Deret
-- Status: 11 Terisi, 4 Tersedia
-- --------------------------------------------------------
INSERT INTO `units` (`id`, `name`, `location`, `floor_type`, `price`, `status`, `tenant_name`, `tenant_phone`, `due_day`, `facilities`, `image`, `description`) VALUES
-- RT 015 (6 Unit - Bangunan Tingkat 2 Lantai)
(1, 'RT 015 — Lantai Atas No. 1', 'RT 015', 'Lantai Atas', 2000000, 'terisi', 'Siti Rahmawati', '081298765432', 3, 'Kamar Tidur, Ruang Tamu, Dapur Mini, Kamar Mandi Dalam, Balkon Atas, Listrik Token 1300W, Bebas Banjir', 'assets/images/rt015_tingkat.jpg', 'Unit lantai atas dengan sirkulasi udara sejuk, pemandangan asri, dan balkon pribadi.'),
(2, 'RT 015 — Lantai Atas No. 2', 'RT 015', 'Lantai Atas', 2000000, 'terisi', 'Budi Santoso', '081387654321', 3, 'Kamar Tidur Luas, Ruang Tamu, Kamar Mandi Keramik, Dapur, Balkon, Parkir Motor Aman', 'assets/images/rt015_tingkat.jpg', 'Unit contoh Budi Santoso di Lantai Atas RT 015 dengan ventilasi pencahayaan alami yang baik.'),
(3, 'RT 015 — Lantai Atas No. 3', 'RT 015', 'Lantai Atas', 1900000, 'tersedia', NULL, NULL, 3, 'Kamar Tidur, Ruang Tamu, Kamar Mandi Bersih, Dapur, Balkon, Tempat Jemur, Token 1300W', 'assets/images/rt015_tingkat.jpg', 'Unit posisi sudut lantai atas, sangat tenang dan cocok untuk pasutri atau karyawan.'),
(4, 'RT 015 — Lantai Bawah No. 1', 'RT 015', 'Lantai Bawah', 2100000, 'terisi', 'Ahmad Fauzi', '085712345678', 3, 'Teras Depan, Ruang Tamu, Kamar Tidur, Dapur, Kamar Mandi Dalam, Akses Mudah Tanpa Tangga', 'assets/images/rt015_tingkat.jpg', 'Unit lantai bawah dekat akses parkir dan pintu gerbang utama RT 015.'),
(5, 'RT 015 — Lantai Bawah No. 2', 'RT 015', 'Lantai Bawah', 2100000, 'terisi', 'Hendra Wijaya', '087890123456', 3, 'Teras Depan, Ruang Tamu, Kamar Tidur, Dapur Keramik, Kamar Mandi Dalam, Listrik 1300W', 'assets/images/rt015_tingkat.jpg', 'Unit tengah lantai bawah yang sejuk dan terlindung dari terik matahari langsung.'),
(6, 'RT 015 — Lantai Bawah No. 3', 'RT 015', 'Lantai Bawah', 2100000, 'tersedia', NULL, NULL, 3, 'Teras Depan Luas, Kamar Tidur, Ruang Tamu, Dapur, Kamar Mandi Dalam, Parkir Motor Tepat di Depan', 'assets/images/rt015_tingkat.jpg', 'Unit siap huni lantai bawah, baru saja dicat ulang dan dibersihkan.'),

-- RT 001 (6 Unit - Bangunan Mandiri Khas Perkampungan Nyaman)
(7, 'RT 001 — Unit 1 Teras Asri', 'RT 001', '1 Lantai', 1850000, 'terisi', 'Dedi Kurniawan', '081912345670', 3, 'Teras Keramik Kuning Pastel, Ruang Utama, Kamar Tidur, Kamar Mandi, Dapur, Rak Sepatu', 'assets/images/rt001_unit1.jpg', 'Unit favorit dengan teras depan beratap teduh dan rak tanaman asri.'),
(8, 'RT 001 — Unit 2 Patio Hijau', 'RT 001', '1 Lantai', 1800000, 'terisi', 'Rina Marlina', '082198765430', 3, 'Teras Keramik Biru, Kamar Tidur Nyaman, Ruang Tamu, Dapur Bersih, Kamar Mandi Dalam', 'assets/images/rt001_unit2.jpg', 'Unit sudut jalan gang dengan pencahayaan alami dan teras santai sore.'),
(9, 'RT 001 — Unit 3 Genteng Klasik', 'RT 001', '1 Lantai', 1800000, 'tersedia', NULL, NULL, 3, 'Teras Berkanopi Kayu, Dinding Cream Hangat, Kamar Tidur, Kamar Mandi, Ruang Tamu, Dapur', 'assets/images/rt001_unit3.jpg', 'Unit bernuansa klasik modern yang asri dengan tanaman bougenville cantik di pelataran.'),
(10, 'RT 001 — Unit 4 Rumah Biru Pastel', 'RT 001', '1 Lantai', 1900000, 'terisi', 'Eko Prasetyo', '085211223344', 3, 'Fasad Biru Pastel, Pagar Minimalis Putih, Kran Cuci Depan, Ruang Tamu, Kamar Mandi, Dapur', 'assets/images/rt001_unit4.jpg', 'Unit dengan warna biru pastel kalem, saluran air bersih lancar dan parkir motor privat.'),
(11, 'RT 001 — Unit 5 Rumah Depan Gang', 'RT 001', '1 Lantai', 1850000, 'terisi', 'Maya Indah', '081399887766', 3, 'Fasad Krem Lembut, Teras Keramik Cokelat, Kamar Tidur, Kamar Mandi Keramik, Ruang Tamu', 'assets/images/rt001_unit5.jpg', 'Akses sangat strategis di depan jalan gang, mudah untuk keluar masuk kendaraan.'),
(12, 'RT 001 — Unit 6 Pagar Hijau Mint', 'RT 001', '1 Lantai', 1800000, 'terisi', 'Wahyu Hidayat', '087766554433', 3, 'Pagar Dorong Aman, Teras Keramik Motif Batu, Dinding Mint Pastel, Ruang Tamu, Kamar Mandi', 'assets/images/rt001_unit6.jpg', 'Unit berpagar pribadi, sangat aman dan cocok untuk privasi tinggi keluarga kecil.'),

-- RT 011 (3 Unit - Deret 3 Pintu)
(13, 'RT 011 — Deret Pintu 1', 'RT 011', '1 Lantai', 1700000, 'terisi', 'Farhan Syah', '081233445566', 3, 'Pintu Kayu Solid, Kanopi Biru Cerah, Ruang Tamu, Kamar Tidur, Dapur, Kamar Mandi Dalam', 'assets/images/rt011_deret.jpg', 'Unit deret nomor 1 paling dekat dengan akses jalan masuk gang RT 011.'),
(14, 'RT 011 — Deret Pintu 2', 'RT 011', '1 Lantai', 1700000, 'terisi', 'Mega Lestari', '085811229988', 3, 'Pintu Kayu Solid, Kanopi Biru, Rak Sepatu Depan, Kamar Tidur, Ruang Tamu, Kamar Mandi', 'assets/images/rt011_deret.jpg', 'Unit deret tengah yang tenang, tetangga ramah dan lingkungan bersih.'),
(15, 'RT 011 — Deret Pintu 3', 'RT 011', '1 Lantai', 1650000, 'tersedia', NULL, NULL, 3, 'Pintu Kayu Solid, Ventilasi Jendela Jeruji Aman, Kamar Tidur, Ruang Tamu, Kamar Mandi Dalam', 'assets/images/rt011_deret.jpg', 'Unit deret posisi paling ujung, tenang tanpa lalu lalang, harga terjangkau.');

-- --------------------------------------------------------
-- DATA CONTOH: USERS
-- 1. Pemilik (Herachan): genieherawati25@gmail.com / genieheracantik05
-- 2. Penyewa 1 (Budi Santoso): budi@example.com / budi123
-- 3. Penyewa 2 (Siti Rahmawati): siti@example.com / siti123
-- Hash dihasilkan dengan password_hash('password', PASSWORD_BCRYPT)
-- --------------------------------------------------------
INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `phone`, `unit_id`) VALUES
(1, 'Herachan', 'genieherawati25@gmail.com', '$2y$12$ffCSPosKxTwgf9Fw1aRvo.np4jHj/IiZCUbkfbWCFRa6vDyMP0Mr2', 'owner', '089618287450', NULL),
(2, 'Budi Santoso', 'budi@example.com', '$2y$10$xZ7Y3v9e4gX1WfOiqWlXeU5h13z2Y6RzT.oZ7C8gZ6x8dY8Z8t2B', 'tenant', '081387654321', 2),
(3, 'Siti Rahmawati', 'siti@example.com', '$2y$12$9H/gMiKCyUcrO0X3p.Zg8ODv/W3wdTmo/45/xJYPi.omwk0tZFl/i', 'tenant', '081298765432', 1);

-- --------------------------------------------------------
-- DATA CONTOH: PAYMENTS (Tagihan Bulan Aktif)
-- Periode 2026-10 (Jatuh tempo 3 Oktober 2026)
-- Budi Santoso di Unit 2 status 'belum_bayar'
-- Siti Rahmawati di Unit 1 status 'lunas'
-- --------------------------------------------------------
INSERT INTO `payments` (`id`, `unit_id`, `user_id`, `period`, `amount`, `status`, `payment_date`, `proof_note`, `verified_at`) VALUES
(1, 1, 3, '2026-10', 2000000, 'lunas', '2026-10-02', 'Transfer m-BCA a.n Siti', '2026-10-02 14:30:00'),
(2, 2, 2, '2026-10', 2000000, 'belum_bayar', NULL, NULL, NULL),
(3, 4, NULL, '2026-10', 2100000, 'lunas', '2026-10-01', 'Tunai via Herachan', '2026-10-01 10:00:00'),
(4, 5, NULL, '2026-10', 2100000, 'lunas', '2026-10-03', 'Transfer BCA Hendra', '2026-10-03 09:15:00'),
(5, 7, NULL, '2026-10', 1850000, 'menunggu_verifikasi', '2026-10-03', 'Sudah transfer BCA 1.850.000 via mobile banking jam 13.00', NULL),
(6, 8, NULL, '2026-10', 1800000, 'lunas', '2026-10-02', 'Transfer BCA Rina', '2026-10-02 18:00:00'),
(7, 10, NULL, '2026-10', 1900000, 'belum_bayar', NULL, NULL, NULL),
(8, 11, NULL, '2026-10', 1850000, 'lunas', '2026-10-01', 'Transfer BCA Maya', '2026-10-01 11:20:00'),
(9, 12, NULL, '2026-10', 1800000, 'lunas', '2026-10-03', 'Transfer BCA Wahyu', '2026-10-03 16:45:00'),
(10, 13, NULL, '2026-10', 1700000, 'lunas', '2026-10-02', 'Transfer BCA Farhan', '2026-10-02 20:10:00'),
(11, 14, NULL, '2026-10', 1700000, 'menunggu_verifikasi', '2026-10-03', 'Tf BCA a.n Mega Lestari', NULL);

-- Riwayat Bulan Sebelumnya untuk Budi Santoso
INSERT INTO `payments` (`unit_id`, `user_id`, `period`, `amount`, `status`, `payment_date`, `proof_note`, `verified_at`) VALUES
(2, 2, '2026-09', 2000000, 'lunas', '2026-09-02', 'Transfer BCA m-Banking Budi', '2026-09-02 10:15:00'),
(2, 2, '2026-08', 2000000, 'lunas', '2026-08-03', 'Transfer BCA m-Banking Budi', '2026-08-03 11:45:00');

-- --------------------------------------------------------
-- DATA CONTOH: REPORTS (Laporan Kerusakan)
-- --------------------------------------------------------
INSERT INTO `reports` (`id`, `user_id`, `reporter_name`, `reporter_phone`, `unit_name`, `type`, `description`, `status`, `admin_note`) VALUES
(1, 2, 'Budi Santoso', '081387654321', 'RT 015 — Lantai Atas No. 2', 'Air', 'Kran wastafel cuci piring di balkon sedikit menetes dan debit air agak kecil sejak kemarin sore.', 'Sedang Diproses', 'Tukang ledeng dijadwalkan datang besok pukul 10.00 pagi.'),
(2, NULL, 'Siti Rahmawati', '081298765432', 'RT 015 — Lantai Atas No. 1', 'Listrik', 'Lampu balkon depan mati, perlu diganti bohlam baru.', 'Selesai', 'Sudah diganti dengan bohlam LED Philips 9W oleh Herachan.'),
(3, NULL, 'Wahyu Hidayat', '087766554433', 'RT 001 — Unit 6 Pagar Hijau Mint', 'Kunci', 'Grendel pintu gerbang kecil agak seret saat digembok malam hari.', 'Menunggu', NULL);

-- --------------------------------------------------------
-- DATA CONTOH: INQUIRIES (Tanya Ketersediaan)
-- --------------------------------------------------------
INSERT INTO `inquiries` (`id`, `name`, `phone`, `email`, `unit_interest`, `message`, `status`) VALUES
(1, 'Dimas Setiawan', '081288990011', 'dimas@gmail.com', 'RT 015 — Lantai Atas No. 3', 'Halo Herachan, saya tertarik dengan kontrakan lantai atas no 3. Apakah boleh survei lokasi hari Sabtu ini pukul 14.00?', 'sudah_dibalas'),
(2, 'Anita Putri', '085611223388', 'anita@gmail.com', 'RT 001 — Unit 3 Genteng Klasik', 'Selamat siang, kontrakan di RT 001 yang ada tanaman bougenville masih kosong kah? Parkir motor muat 2 motor tidak ya?', 'belum_dibalas');
