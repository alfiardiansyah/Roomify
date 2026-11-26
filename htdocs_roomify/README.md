# Roomify — Kontrakan Herachan

Aplikasi Web Manajemen 15 Unit Kontrakan berbasis **PHP NATIVE (tanpa framework, tanpa Laravel)** dan database **MySQL (PDO)**, didesain untuk berjalan langsung di **XAMPP (`htdocs/roomify`)** tanpa perlu composer ataupun dependensi eksternal.

---

## 🎨 Tema & Desain
- **Warna:** Kombinasi hangat dan estetik **Pastel Pink** (`#FCE7EC` / `#BE185D`) & **Butter Yellow** (`#FEF9C3` / `#EAB308`).
- **Tipografi:** Plus Jakarta Sans yang modern dan mudah dibaca.
- **Responsif:** Mobile-friendly untuk smartphone, tablet, maupun laptop.

---

## 🏘️ 15 Unit Kontrakan di 3 Lokasi
1. **RT 015 (6 Unit):** Bangunan tingkat modern 2 lantai.
   - Lantai Atas No. 1, 2, 3 (Balkon, ventilasi sejuk)
   - Lantai Bawah No. 1, 2, 3 (Akses mudah langsung)
   - *Semua 6 unit RT 015 menggunakan foto bangunan tingkat 2 lantai yang sama.*
2. **RT 001 (6 Unit):** Rumah mandiri 1 lantai dengan fasad unik masing-masing (Teras asri kuning, patio keramik biru, genteng klasik bougenville, cat biru pastel, depan jalan gang, dan pagar mint privat).
3. **RT 011 (3 Unit):** Kontrakan berderet 3 pintu satu atap dengan kanopi biru dan pintu kayu solid.
- **Status:** 11 unit Terisi, 4 unit Tersedia.
- **Penyewa Contoh:** Budi Santoso di *RT 015 — Lantai Atas No. 2*, sewa Rp2.000.000/bulan, jatuh tempo tanggal 3, status belum bayar.

---

## 👥 Hak Akses & Peran Pengguna
1. **Tamu (Calon Penyewa):**
   - Melihat statistik unit (total 15, terisi 11, tersedia 4).
   - Melihat daftar unit dengan filter interaktif (*Semua, Tersedia, Terisi, RT 015, RT 001, RT 011*).
   - Detail spesifikasi fasilitas, listrik, air, dan foto kontrakan asli.
   - Halaman kontak pemilik Herachan, WA `0896-1828-7450`, dan form "Tanya ketersediaan unit".
   - *Kebijakan:* Tamu tidak perlu mendaftar; akun penyewa hanya dibuatkan langsung oleh Pemilik saat resmi menyewa.
2. **Penyewa (Login):**
   - Banner pengingat otomatis jatuh tempo H-7 (tanggal 3 tiap bulan).
   - Tagihan aktif sewa bulanan, instruksi rekening BCA `8830-1928-33` a.n Herachan.
   - Tombol "Salin Nomor Rekening" dan "Konfirmasi Telah Transfer".
   - Riwayat pembayaran bulanan.
   - Form lapor kerusakan fasilitas (Air, Listrik, Kunci, Lainnya) beserta tabel status perbaikan (*Menunggu*, *Sedang Diproses*, *Selesai*).
3. **Pemilik / Herachan (Login):**
   - Dashboard analitik: total unit, terisi vs kosong, jumlah lunas & rupiah terkumpul bulan ini.
   - Verifikasi pembayaran sewa: tombol "Tandai Lunas" dan tombol "Kirim Pengingat WA" (otomatis membuka wa.me dengan pesan ramah berisi nama penyewa, unit, dan nominal tagihan).
   - Kelola laporan kerusakan: update status teknisi (*Menunggu*, *Sedang Diproses*, *Selesai*) dan beri catatan.
   - Kelola pesan pertanyaan dan permintaan survei dari tamu.
   - Kelola 15 unit (Tambah, Edit harga/fasilitas/status, Hapus).
   - **Form Pembuatan Akun Penyewa Baru:** Khusus pemilik untuk mendaftarkan akun penghuni baru ke database.

---

## 🔒 Fitur Keamanan & Kualitas Kode
- **Koneksi PDO:** Menggunakan prepared statements dengan parameter binding di seluruh query untuk mencegah SQL Injection.
- **Autentikasi:** Password di-hash menggunakan `password_hash($pwd, PASSWORD_BCRYPT)` dan diverifikasi dengan `password_verify()`.
- **Session Security:** `session_regenerate_id(true)` saat login untuk mencegah session fixation.
- **Perlindungan CSRF:** Token CSRF acak berbasis session di semua form POST (`csrf_field()` & `verify_csrf()`).
- **XSS Prevention:** Fungsi helper `escape()` berbasis `htmlspecialchars()` di seluruh output tampilan.
- **Pola PRG:** Post-Redirect-Get dengan flash message notifikasi (`set_flash()` / `get_flash()`).

---

## 🚀 Panduan Instalasi di XAMPP

1. **Jalankan XAMPP:**
   - Buka **XAMPP Control Panel**.
   - Klik tombol **Start** pada modul **Apache** dan **MySQL**.

2. **Pindahkan Folder Project:**
   - Salin seluruh isi folder ini ke direktori:
     ```
     C:\xampp\htdocs\roomify\
     ```
   - Pastikan strukturnya menjadi:
     ```
     htdocs/
       └── roomify/
             ├── assets/
             │     ├── images/
             │     └── style.css
             ├── includes/
             │     ├── functions.php
             │     ├── header.php
             │     └── footer.php
             ├── config.php
             ├── database.sql
             ├── index.php
             ├── kontrakan.php
             ├── unit.php
             ├── pembayaran.php
             ├── lapor.php
             ├── kontak.php
             ├── dashboard.php
             ├── unit_edit.php
             ├── login.php
             ├── logout.php
             └── README.md
     ```

3. **Import Database di phpMyAdmin:**
   - Buka browser lalu kunjungi: `http://localhost/phpmyadmin/`
   - Klik tab **Import** di bagian atas (atau buat database baru bernama `roomify_db`).
   - Klik tombol **Choose File** / **Pilih File**, pilih file `database.sql` yang berada di dalam folder `C:\xampp\htdocs\roomify\database.sql`.
   - Scroll ke bawah dan klik tombol **Go** / **Kirim**.
   - Database `roomify_db` beserta 5 tabel (`users`, `units`, `payments`, `reports`, `inquiries`) dan 15 data unit akan terbuat secara otomatis.

4. **Akses Aplikasi:**
   - Buka browser dan buka alamat:
     ```
     http://localhost/roomify/
     ```

---

## 🔑 Akun Siap Pakai di database.sql
- **Pemilik (Herachan):**
  - **Email:** `genieherawati25@gmail.com`
  - **Password:** `genieheracantik05`
- **Penyewa 1 (Budi Santoso - Unit RT 015 Lantai Atas No. 2):**
  - **Email:** `budi@example.com`
  - **Password:** `budi123`
- **Penyewa 2 (Siti Rahmawati - Unit RT 015 Lantai Atas No. 1):**
  - **Email:** `siti@example.com`
  - **Password:** `siti123`
- **Tamu:** Langsung jelajahi tanpa login.
