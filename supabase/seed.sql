-- ===================================================================
-- Roomify - Kontrakan Herachan
-- Seed Data for 15 Units, Initial Payments, Reports & Inquiries
-- Run AFTER supabase/schema.sql in Supabase SQL Editor
-- ===================================================================

INSERT INTO public.units (id, name, location, floor_type, price, status, tenant_name, tenant_phone, due_day, facilities, image, description, electricity_type, water_type)
VALUES
  (1, 'RT 015 — Lantai Atas No. 1', 'RT 015', 'Lantai Atas', 2000000, 'terisi', 'Siti Rahmawati', '081298765432', 3, 'Kamar Tidur Luas, Ruang Tamu, Dapur Mini, Kamar Mandi Dalam, Balkon Atas, Listrik Token 1300W', '/assets/aistudio/kontrakan_tingkat_3atas_3bawah_99fba7cc.jpg', 'Unit lantai atas dengan sirkulasi udara sejuk, pemandangan terbuka, dan balkon pribadi untuk bersantai sore.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (2, 'RT 015 — Lantai Atas No. 2', 'RT 015', 'Lantai Atas', 2000000, 'terisi', 'Budi Santoso', '081387654321', 3, 'Kamar Tidur Luas, Ruang Tamu Nyaman, Kamar Mandi Keramik, Dapur, Balkon, Parkir Motor Aman', '/assets/aistudio/kontrakan_tingkat_3atas_3bawah_99fba7cc.jpg', 'Unit contoh Budi Santoso di Lantai Atas RT 015 dengan ventilasi pencahayaan alami yang baik, tenang, dan bersih.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (3, 'RT 015 — Lantai Atas No. 3', 'RT 015', 'Lantai Atas', 1900000, 'tersedia', NULL, NULL, 3, 'Kamar Tidur, Ruang Tamu, Kamar Mandi Bersih, Dapur, Balkon, Tempat Jemur, Token 1300W', '/assets/aistudio/kontrakan_tingkat_3atas_3bawah_99fba7cc.jpg', 'Unit posisi sudut lantai atas, sangat tenang dan cocok untuk pasutri atau karyawan.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (4, 'RT 015 — Lantai Bawah No. 1', 'RT 015', 'Lantai Bawah', 2100000, 'terisi', 'Ahmad Fauzi', '085712345678', 3, 'Teras Depan, Ruang Tamu, Kamar Tidur, Dapur, Kamar Mandi Dalam, Akses Mudah Tanpa Tangga', '/assets/aistudio/kontrakan_tingkat_3atas_3bawah_99fba7cc.jpg', 'Unit lantai bawah dekat akses parkir dan pintu gerbang utama RT 015.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (5, 'RT 015 — Lantai Bawah No. 2', 'RT 015', 'Lantai Bawah', 2100000, 'terisi', 'Hendra Wijaya', '087890123456', 3, 'Teras Depan, Ruang Tamu, Kamar Tidur, Dapur Keramik, Kamar Mandi Dalam, Listrik 1300W', '/assets/aistudio/kontrakan_tingkat_3atas_3bawah_99fba7cc.jpg', 'Unit tengah lantai bawah yang sejuk dan terlindung dari terik matahari langsung.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (6, 'RT 015 — Lantai Bawah No. 3', 'RT 015', 'Lantai Bawah', 2100000, 'tersedia', NULL, NULL, 3, 'Teras Depan Luas, Kamar Tidur, Ruang Tamu, Dapur, Kamar Mandi Dalam, Parkir Motor Tepat di Depan', '/assets/aistudio/kontrakan_tingkat_3atas_3bawah_99fba7cc.jpg', 'Unit siap huni lantai bawah, baru saja dicat ulang dan dibersihkan.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (7, 'RT 001 — Unit 1 Teras Asri', 'RT 001', '1 Lantai', 1850000, 'terisi', 'Dedi Kurniawan', '081912345670', 3, 'Teras Keramik Kuning Pastel, Ruang Utama, Kamar Tidur, Kamar Mandi, Dapur, Rak Sepatu', '/assets/aistudio/kontrakan_mandiri_satu_teras_6516fb4a.jpg', 'Unit favorit dengan teras depan beratap teduh dan rak tanaman asri.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (8, 'RT 001 — Unit 2 Patio Hijau', 'RT 001', '1 Lantai', 1800000, 'terisi', 'Rina Marlina', '082198765430', 3, 'Teras Keramik Biru, Kamar Tidur Nyaman, Ruang Tamu, Dapur Bersih, Kamar Mandi Dalam', '/assets/aistudio/kontrakan_mandiri_satu_patio_1b54f72f.jpg', 'Unit sudut jalan gang dengan pencahayaan alami dan teras santai sore.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (9, 'RT 001 — Unit 3 Genteng Klasik', 'RT 001', '1 Lantai', 1800000, 'tersedia', NULL, NULL, 3, 'Teras Berkanopi Kayu, Dinding Cream Hangat, Kamar Tidur, Kamar Mandi, Ruang Tamu, Dapur', '/assets/aistudio/kontrakan_mandiri_satu_genteng_368c16d8.jpg', 'Unit bernuansa klasik modern yang asri dengan tanaman bougenville cantik di pelataran.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (10, 'RT 001 — Unit 4 Rumah Biru Pastel', 'RT 001', '1 Lantai', 1900000, 'terisi', 'Eko Prasetyo', '085211223344', 3, 'Fasad Biru Pastel, Pagar Minimalis Putih, Kran Cuci Depan, Ruang Tamu, Kamar Mandi, Dapur', '/assets/aistudio/kontrakan_mandiri_satu_biru_2c4d1cfe.jpg', 'Unit dengan warna biru pastel kalem, saluran air bersih lancar dan parkir motor privat.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (11, 'RT 001 — Unit 5 Rumah Depan Gang', 'RT 001', '1 Lantai', 1850000, 'terisi', 'Maya Indah', '081399887766', 3, 'Fasad Krem Lembut, Teras Keramik Cokelat, Kamar Tidur, Kamar Mandi Keramik, Ruang Tamu', '/assets/aistudio/kontrakan_jkt_rumah_depan_0016b454.jpg', 'Akses sangat strategis di depan jalan gang, mudah untuk keluar masuk kendaraan.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (12, 'RT 001 — Unit 6 Pagar Hijau Mint', 'RT 001', '1 Lantai', 1800000, 'terisi', 'Wahyu Hidayat', '087766554433', 3, 'Pagar Dorong Aman, Teras Keramik Motif Batu, Dinding Mint Pastel, Ruang Tamu, Kamar Mandi', '/assets/aistudio/kontrakan_mandiri_satu_pagar_675bdd61.jpg', 'Unit berpagar pribadi, sangat aman dan cocok untuk privasi tinggi keluarga kecil.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (13, 'RT 011 — Deret Pintu 1', 'RT 011', '1 Lantai', 1700000, 'terisi', 'Farhan Syah', '081233445566', 3, 'Pintu Kayu Solid, Kanopi Biru Cerah, Ruang Tamu, Kamar Tidur, Dapur, Kamar Mandi Dalam', '/assets/aistudio/kontrakan_3deret_gang_jkt_e98a5d36.jpg', 'Unit deret nomor 1 paling dekat dengan akses jalan masuk gang RT 011.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (14, 'RT 011 — Deret Pintu 2', 'RT 011', '1 Lantai', 1700000, 'terisi', 'Mega Lestari', '085811229988', 3, 'Pintu Kayu Solid, Kanopi Biru, Rak Sepatu Depan, Kamar Tidur, Ruang Tamu, Kamar Mandi', '/assets/aistudio/kontrakan_3deret_gang_jkt_e98a5d36.jpg', 'Unit deret tengah yang tenang, tetangga ramah dan lingkungan bersih.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran'),
  (15, 'RT 011 — Deret Pintu 3', 'RT 011', '1 Lantai', 1650000, 'tersedia', NULL, NULL, 3, 'Pintu Kayu Solid, Ventilasi Jendela Jeruji Aman, Kamar Tidur, Ruang Tamu, Kamar Mandi Dalam', '/assets/aistudio/kontrakan_3deret_gang_jkt_e98a5d36.jpg', 'Unit deret posisi paling ujung, tenang tanpa lalu lalang, harga terjangkau.', 'Token Listrik 1300W', 'Air Jetpump Bersih Bebas Iuran')
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('public.units', 'id'), COALESCE((SELECT MAX(id) FROM public.units), 1), true);

-- Seed active-month payments for occupied units so dashboard works out of the box
INSERT INTO public.payments (unit_id, period, amount, status, payment_date, proof_note, verified_at)
VALUES
  (1, to_char(CURRENT_DATE, 'YYYY-MM'), 2000000, 'lunas', CURRENT_DATE - 1, 'Transfer m-BCA a.n Siti', now() - interval '1 day'),
  (2, to_char(CURRENT_DATE, 'YYYY-MM'), 2000000, 'belum_bayar', NULL, NULL, NULL),
  (4, to_char(CURRENT_DATE, 'YYYY-MM'), 2100000, 'lunas', CURRENT_DATE - 2, 'Tunai via Herachan', now() - interval '2 days'),
  (5, to_char(CURRENT_DATE, 'YYYY-MM'), 2100000, 'lunas', CURRENT_DATE, 'Transfer BCA Hendra', now()),
  (7, to_char(CURRENT_DATE, 'YYYY-MM'), 1850000, 'menunggu_verifikasi', CURRENT_DATE, 'Sudah transfer BCA 1.850.000 via mobile banking', NULL),
  (8, to_char(CURRENT_DATE, 'YYYY-MM'), 1800000, 'lunas', CURRENT_DATE - 1, 'Transfer BCA Rina', now() - interval '1 day'),
  (10, to_char(CURRENT_DATE, 'YYYY-MM'), 1900000, 'belum_bayar', NULL, NULL, NULL),
  (11, to_char(CURRENT_DATE, 'YYYY-MM'), 1850000, 'lunas', CURRENT_DATE - 2, 'Transfer BCA Maya', now() - interval '2 days'),
  (12, to_char(CURRENT_DATE, 'YYYY-MM'), 1800000, 'lunas', CURRENT_DATE, 'Transfer BCA Wahyu', now()),
  (13, to_char(CURRENT_DATE, 'YYYY-MM'), 1700000, 'lunas', CURRENT_DATE - 1, 'Transfer BCA Farhan', now() - interval '1 day'),
  (14, to_char(CURRENT_DATE, 'YYYY-MM'), 1700000, 'menunggu_verifikasi', CURRENT_DATE, 'Tf BCA a.n Mega Lestari', NULL),
  -- Historical sample rows for Budi (Unit 2)
  (2, to_char(CURRENT_DATE - interval '1 month', 'YYYY-MM'), 2000000, 'lunas', (CURRENT_DATE - interval '1 month')::date, 'Transfer BCA m-Banking Budi', now() - interval '1 month'),
  (2, to_char(CURRENT_DATE - interval '2 months', 'YYYY-MM'), 2000000, 'lunas', (CURRENT_DATE - interval '2 months')::date, 'Transfer BCA m-Banking Budi', now() - interval '2 months')
ON CONFLICT (unit_id, period) DO NOTHING;

-- Sample maintenance reports
INSERT INTO public.reports (unit_id, reporter_name, reporter_phone, unit_name, type, description, status, admin_note)
VALUES
  (2, 'Budi Santoso', '081387654321', 'RT 015 — Lantai Atas No. 2', 'Air', 'Kran wastafel cuci piring di balkon sedikit menetes dan debit air agak kecil sejak kemarin sore.', 'Sedang Diproses', 'Tukang ledeng dijadwalkan datang besok pukul 10.00 pagi.'),
  (1, 'Siti Rahmawati', '081298765432', 'RT 015 — Lantai Atas No. 1', 'Listrik', 'Lampu balkon depan mati, perlu diganti bohlam baru.', 'Selesai', 'Sudah diganti dengan bohlam LED Philips 9W oleh Herachan.'),
  (12, 'Wahyu Hidayat', '087766554433', 'RT 001 — Unit 6 Pagar Hijau Mint', 'Kunci', 'Grendel pintu gerbang kecil agak seret saat digembok malam hari.', 'Menunggu', NULL);

-- Sample inquiries
INSERT INTO public.inquiries (name, phone, email, unit_interest, message, status)
VALUES
  ('Dimas Setiawan', '081288990011', 'dimas@gmail.com', 'RT 015 — Lantai Atas No. 3', 'Halo Herachan, saya tertarik dengan kontrakan lantai atas no 3. Apakah boleh survei lokasi hari Sabtu ini pukul 14.00?', 'sudah_dibalas'),
  ('Anita Putri', '085611223388', 'anita@gmail.com', 'RT 001 — Unit 3 Genteng Klasik', 'Selamat siang, kontrakan di RT 001 yang ada tanaman bougenville masih kosong kah? Parkir motor muat 2 motor tidak ya?', 'belum_dibalas');

