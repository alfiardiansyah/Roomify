<?php
/**
 * ===================================================================
 * Roomify - Kontrakan Herachan
 * File: config.php
 * Konfigurasi Database PDO, Session & Konstanta Aplikasi
 * ===================================================================
 */

// Mulai session jika belum berjalan
if (session_status() === PHP_SESSION_NONE) {
    // Pengaturan cookie session yang aman
    session_set_cookie_params([
        'lifetime' => 86400 * 7, // 7 hari
        'path' => '/',
        'domain' => '',
        'secure' => isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on',
        'httponly' => true,
        'samesite' => 'Lax'
    ]);
    session_start();
}

// Konfigurasi Database MySQL XAMPP
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'roomify_db');
define('DB_PORT', '3306');

// Informasi Pemilik Kontrakan Herachan
define('APP_NAME', 'Roomify — Kontrakan Herachan');
define('OWNER_NAME', 'Herachan');
define('OWNER_NICKNAME', 'Herachan');
define('OWNER_EMAIL', 'genieherawati25@gmail.com');
define('OWNER_PHONE', '089618287450'); // Format tanpa tanda hubung untuk wa.me
define('OWNER_PHONE_DISPLAY', '0896-1828-7450');
define('BANK_NAME', 'Bank BCA');
define('BANK_ACCOUNT_NO', '8830192833');
define('BANK_ACCOUNT_DISPLAY', '8830-1928-33');
define('BANK_ACCOUNT_HOLDER', 'Herachan');
define('DEFAULT_DUE_DAY', 3); // Jatuh tempo tanggal 3 tiap bulan

// Inisialisasi Koneksi PDO
try {
    $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME . ";charset=utf8mb4";
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
} catch (PDOException $e) {
    // Tangani jika database belum dibuat di phpMyAdmin
    $db_error_message = $e->getMessage();
    $pdo = null;
}
