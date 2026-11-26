<?php
/**
 * ===================================================================
 * Roomify - Kontrakan Herachan
 * File: logout.php
 * Proses Keluar Sesi Akun
 * ===================================================================
 */

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/functions.php';

// Hapus seluruh session
$_SESSION = [];

if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(
        session_name(),
        '',
        time() - 42000,
        $params["path"],
        $params["domain"],
        $params["secure"],
        $params["httponly"]
    );
}

session_destroy();

// Mulai sesi baru khusus untuk menampung flash message keluar
session_start();
set_flash('info', 'Anda telah berhasil keluar dari akun.');

header('Location: login.php');
exit;
