<?php
/**
 * ===================================================================
 * Roomify - Kontrakan Herachan
 * File: includes/header.php
 * Template Bagian Atas & Navbar Navigasi Responsif
 * ===================================================================
 */

require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/functions.php';

$current_page = basename($_SERVER['PHP_SELF']);
$logged_user = current_user();
$flash = get_flash();
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= isset($page_title) ? escape($page_title) . ' — ' . APP_NAME : APP_NAME ?></title>
    <!-- Google Fonts: Plus Jakarta Sans -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <!-- File CSS Utama -->
    <link rel="stylesheet" href="assets/style.css">
    <style>
      .mobile-menu-toggle { display:none; background:#fff; border:1px solid var(--pink-200); border-radius:10px; padding:.45rem .7rem; font-size:1.2rem; cursor:pointer; color:var(--pink-700); }
      @media (max-width: 800px) { .mobile-menu-toggle { display:block; } }
    </style>
</head>
<body>

<!-- LAYOUT UTAMA DENGAN SIDEBAR KIRI -->
<div class="app-layout">
  <aside class="app-sidebar">
    <a href="index.php" class="sidebar-brand">
      <span class="sidebar-logo">🏡</span>
      <span><strong>Roomify</strong><small>Kontrakan Herachan</small></span>
    </a>
    <div class="sidebar-section-label">MENU UTAMA</div>
    <nav class="sidebar-nav" aria-label="Navigasi utama">
      <a href="index.php" class="sidebar-link <?= ($current_page === 'index.php') ? 'active' : '' ?>"><span class="sidebar-icon">⌂</span><span>Beranda</span></a>
      <a href="kontrakan.php" class="sidebar-link <?= ($current_page === 'kontrakan.php' || $current_page === 'unit.php') ? 'active' : '' ?>"><span class="sidebar-icon">▦</span><span>Unit Kontrakan</span></a>
      <?php if (is_tenant() || is_owner()): ?>
        <a href="pembayaran.php" class="sidebar-link <?= ($current_page === 'pembayaran.php') ? 'active' : '' ?>"><span class="sidebar-icon">▤</span><span>Pembayaran</span></a>
        <a href="lapor.php" class="sidebar-link <?= ($current_page === 'lapor.php') ? 'active' : '' ?>"><span class="sidebar-icon">⚒</span><span>Lapor Kerusakan</span></a>
      <?php endif; ?>
      <?php if (!is_owner()): ?>
        <a href="kontak.php" class="sidebar-link <?= ($current_page === 'kontak.php') ? 'active' : '' ?>"><span class="sidebar-icon">✉</span><span>Kontak Pemilik</span></a>
      <?php endif; ?>
      <?php if (is_owner()): ?>
        <a href="dashboard.php" class="sidebar-link <?= ($current_page === 'dashboard.php' || $current_page === 'unit_edit.php') ? 'active' : '' ?>"><span class="sidebar-icon">▣</span><span>Dashboard Pemilik</span></a>
      <?php endif; ?>
    </nav>
    <div class="sidebar-bottom">
      <?php if (is_logged_in()): ?>
        <div class="sidebar-user"><span class="user-avatar">👤</span><span><strong><?= escape($logged_user['name']) ?></strong><small><?= $logged_user['role'] === 'owner' ? 'Pemilik' : 'Penyewa' ?></small></span></div>
        <a href="logout.php" class="sidebar-link sidebar-logout"><span class="sidebar-icon">↪</span><span>Keluar</span></a>
      <?php else: ?>
        <a href="login.php" class="sidebar-link <?= ($current_page === 'login.php') ? 'active' : '' ?>"><span class="sidebar-icon">⇥</span><span>Masuk</span></a>
      <?php endif; ?>
    </div>
  </aside>
  <div class="app-main">
    <header class="topbar">
      <button class="mobile-menu-toggle" id="btnToggleMenu" aria-label="Buka menu">☰</button>
      <div><span class="topbar-title"><?= isset($page_title) ? escape($page_title) : 'Selamat datang di Roomify' ?></span><span class="topbar-subtitle">Sistem informasi kontrakan</span></div>
      <span class="topbar-date"><?= date('d M Y') ?></span>
    </header>
    <main class="container">
<!-- NOTIFIKASI FLASH MESSAGE (PRG PATTERN) -->
<main class="container">
    <?php if ($flash): ?>
        <div class="alert alert-<?= escape($flash['type']) ?>" role="alert">
            <span>
                <?php if ($flash['type'] === 'success') echo '✅'; ?>
                <?php if ($flash['type'] === 'danger') echo '❌'; ?>
                <?php if ($flash['type'] === 'warning') echo '⚠️'; ?>
                <?php if ($flash['type'] === 'info') echo 'ℹ️'; ?>
            </span>
            <div><?= escape($flash['message']) ?></div>
        </div>
    <?php endif; ?>
