<?php
/**
 * ===================================================================
 * Roomify - Kontrakan Herachan
 * File: dashboard.php
 * Dashboard Lengkap Pemilik (Herachan)
 * ===================================================================
 */

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/functions.php';

// Wajib Pemilik
require_owner();

$user = current_user();
$current_period = date('Y-m');

// HANDLE ACTIONS (POST DENGAN CSRF)
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();

    // 1. TANDAI PEMBAYARAN LUNAS
    if (isset($_POST['mark_paid'])) {
        $payment_id = (int)($_POST['payment_id'] ?? 0);
        try {
            $stmtM = $pdo->prepare("UPDATE payments SET status = 'lunas', verified_at = NOW() WHERE id = ?");
            $stmtM->execute([$payment_id]);
            set_flash('success', 'Pembayaran berhasil ditandai Lunas!');
        } catch (PDOException $e) {
            set_flash('danger', 'Gagal memperbarui status: ' . $e->getMessage());
        }
        header('Location: dashboard.php#tagihan');
        exit;
    }

    // 2. UPDATE STATUS LAPORAN KERUSAKAN
    if (isset($_POST['update_report_status'])) {
        $report_id = (int)($_POST['report_id'] ?? 0);
        $new_status = $_POST['status'] ?? 'Menunggu';
        $admin_note = trim($_POST['admin_note'] ?? '');

        if (in_array($new_status, ['Menunggu', 'Sedang Diproses', 'Selesai'])) {
            try {
                $stmtR = $pdo->prepare("UPDATE reports SET status = ?, admin_note = ?, updated_at = NOW() WHERE id = ?");
                $stmtR->execute([$new_status, $admin_note, $report_id]);
                set_flash('success', 'Status laporan kerusakan berhasil diperbarui menjadi ' . $new_status . '!');
            } catch (PDOException $e) {
                set_flash('danger', 'Gagal memperbarui laporan: ' . $e->getMessage());
            }
        }
        header('Location: dashboard.php#laporan');
        exit;
    }

    // 3. TANDAI PERTANYAAN SUDAH DIBALAS
    if (isset($_POST['mark_inquiry_replied'])) {
        $inquiry_id = (int)($_POST['inquiry_id'] ?? 0);
        try {
            $stmtI = $pdo->prepare("UPDATE inquiries SET status = 'sudah_dibalas' WHERE id = ?");
            $stmtI->execute([$inquiry_id]);
            set_flash('success', 'Pertanyaan ditandai sudah dibalas.');
        } catch (PDOException $e) {
            set_flash('danger', 'Gagal update status pertanyaan.');
        }
        header('Location: dashboard.php#pesan');
        exit;
    }

    // 4. BUAT AKUN PENYEWA BARU (HANYA BISA OLEH PEMILIK)
    if (isset($_POST['create_tenant_account'])) {
        $name = trim($_POST['tenant_name'] ?? '');
        $email = trim($_POST['tenant_email'] ?? '');
        $password = trim($_POST['tenant_password'] ?? '');
        $phone = trim($_POST['tenant_phone'] ?? '');
        $unit_id = !empty($_POST['unit_id']) ? (int)$_POST['unit_id'] : null;

        if (empty($name) || empty($email) || empty($password) || empty($phone)) {
            set_flash('danger', 'Harap isi seluruh formulir pembuatan akun penyewa.');
        } else {
            try {
                // Cek email ganda
                $stmtC = $pdo->prepare("SELECT id FROM users WHERE email = ?");
                $stmtC->execute([$email]);
                if ($stmtC->fetch()) {
                    set_flash('danger', 'Alamat email tersebut sudah terdaftar.');
                } else {
                    $hashed_pwd = password_hash($password, PASSWORD_BCRYPT);
                    $stmtNew = $pdo->prepare("INSERT INTO users (name, email, password, role, phone, unit_id) VALUES (?, ?, ?, 'tenant', ?, ?)");
                    $stmtNew->execute([$name, $email, $hashed_pwd, $phone, $unit_id]);

                    // Jika unit dipilih, update data penyewa di tabel units
                    if ($unit_id) {
                        $stmtUpU = $pdo->prepare("UPDATE units SET status = 'terisi', tenant_name = ?, tenant_phone = ? WHERE id = ?");
                        $stmtUpU->execute([$name, $phone, $unit_id]);
                    }

                    set_flash('success', "Akun penyewa baru untuk $name ($email) berhasil dibuat!");
                }
            } catch (PDOException $e) {
                set_flash('danger', 'Gagal membuat akun penyewa: ' . $e->getMessage());
            }
        }
        header('Location: dashboard.php#akun-penyewa');
        exit;
    }

    // 5. HAPUS UNIT
    if (isset($_POST['delete_unit'])) {
        $unit_id = (int)($_POST['unit_id'] ?? 0);
        try {
            $stmtDel = $pdo->prepare("DELETE FROM units WHERE id = ?");
            $stmtDel->execute([$unit_id]);
            set_flash('success', 'Unit kontrakan berhasil dihapus.');
        } catch (PDOException $e) {
            set_flash('danger', 'Gagal menghapus unit: ' . $e->getMessage());
        }
        header('Location: dashboard.php#unit-list');
        exit;
    }
}

// QUERY STATISTIK & DATA DASHBOARD
$total_units = 0;
$terisi_count = 0;
$tersedia_count = 0;
$total_lunas_amount = 0;
$lunas_count = 0;
$pending_reports_count = 0;
$new_inquiries_count = 0;

$units_list = [];
$current_payments = [];
$reports_list = [];
$inquiries_list = [];

if ($pdo) {
    try {
        // Units
        $stmtUnits = $pdo->query("SELECT * FROM units ORDER BY location ASC, name ASC");
        $units_list = $stmtUnits->fetchAll();
        $total_units = count($units_list);
        foreach ($units_list as $u) {
            if ($u['status'] === 'terisi') $terisi_count++;
            else $tersedia_count++;
        }

        // Pastikan setiap unit yang terisi memiliki record pembayaran untuk periode aktif
        foreach ($units_list as $u) {
            if ($u['status'] === 'terisi') {
                $stmtCheckP = $pdo->prepare("SELECT id FROM payments WHERE unit_id = ? AND period = ?");
                $stmtCheckP->execute([$u['id'], $current_period]);
                if (!$stmtCheckP->fetch()) {
                    $stmtInsP = $pdo->prepare("INSERT INTO payments (unit_id, period, amount, status) VALUES (?, ?, ?, 'belum_bayar')");
                    $stmtInsP->execute([$u['id'], $current_period, $u['price']]);
                }
            }
        }

        // Tagihan Bulan Ini
        $stmtP = $pdo->prepare("SELECT p.*, u.name as unit_name, u.tenant_name, u.tenant_phone, u.location, u.due_day 
                                FROM payments p 
                                JOIN units u ON p.unit_id = u.id 
                                WHERE p.period = ? 
                                ORDER BY p.status DESC, u.id ASC");
        $stmtP->execute([$current_period]);
        $current_payments = $stmtP->fetchAll();

        foreach ($current_payments as $cp) {
            if ($cp['status'] === 'lunas') {
                $lunas_count++;
                $total_lunas_amount += $cp['amount'];
            }
        }

        // Laporan Kerusakan
        $stmtR = $pdo->query("SELECT * FROM reports ORDER BY FIELD(status, 'Menunggu', 'Sedang Diproses', 'Selesai'), id DESC");
        $reports_list = $stmtR->fetchAll();
        foreach ($reports_list as $r) {
            if ($r['status'] !== 'Selesai') $pending_reports_count++;
        }

        // Pertanyaan Masuk
        $stmtInq = $pdo->query("SELECT * FROM inquiries ORDER BY FIELD(status, 'belum_dibalas', 'sudah_dibalas'), id DESC");
        $inquiries_list = $stmtInq->fetchAll();
        foreach ($inquiries_list as $inq) {
            if ($inq['status'] === 'belum_dibalas') $new_inquiries_count++;
        }

    } catch (PDOException $e) {
        // Handle error
    }
}

$page_title = 'Dashboard Pemilik';
require_once __DIR__ . '/includes/header.php';
?>

<div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;">
    <div>
        <span style="font-size: 0.82rem; font-weight: 700; color: #854D0E; background: var(--butter-100); padding: 4px 12px; border-radius: 9999px;">
            👑 Panel Manajemen Pemilik
        </span>
        <h1 style="font-size: 2rem; font-weight: 800; color: #1F2937; margin-top: 0.3rem;">
            Dashboard Kontrakan Herachan
        </h1>
        <p style="color: #6B7280; font-size: 0.95rem;">
            Selamat bekerja, <strong><?= escape(OWNER_NAME) ?></strong>. Ringkasan operasional periode <strong><?= format_period_id($current_period) ?></strong>.
        </p>
    </div>
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
        <a href="unit_edit.php" class="btn btn-primary">+ Tambah Unit Baru</a>
        <a href="#akun-penyewa" class="btn btn-yellow">+ Buat Akun Penyewa</a>
    </div>
</div>

<!-- STATISTIK KARTU PEMILIK -->
<div class="stats-grid">
    <div class="stat-card">
        <div class="stat-icon pink">🏢</div>
        <div>
            <div class="stat-value"><?= $total_units ?></div>
            <div class="stat-label">Total Unit (15)</div>
        </div>
    </div>
    <div class="stat-card">
        <div class="stat-icon green">🔑</div>
        <div>
            <div class="stat-value"><?= $terisi_count ?> / <?= $total_units ?></div>
            <div class="stat-label">Unit Terisi</div>
        </div>
    </div>
    <div class="stat-card">
        <div class="stat-icon yellow">✨</div>
        <div>
            <div class="stat-value"><?= $tersedia_count ?></div>
            <div class="stat-label">Unit Kosong / Siap Huni</div>
        </div>
    </div>
    <div class="stat-card">
        <div class="stat-icon green">💰</div>
        <div>
            <div class="stat-value"><?= $lunas_count ?> Lunas</div>
            <div class="stat-label"><?= format_rupiah($total_lunas_amount) ?> Terkumpul</div>
        </div>
    </div>
</div>

<!-- TAB NAVIGASI CEPAT DASHBOARD -->
<div class="filter-bar" style="margin-bottom: 2rem;">
    <a href="dashboard.php#tagihan" class="filter-btn active" data-dashboard-target="tagihan">💳 Verifikasi Pembayaran (<?= count($current_payments) ?>)</a>
    <a href="dashboard.php#laporan" class="filter-btn" data-dashboard-target="laporan">🛠️ Laporan Kerusakan (<?= $pending_reports_count ?> Baru)</a>
    <a href="dashboard.php#pesan" class="filter-btn" data-dashboard-target="pesan">💬 Pesan Calon Penyewa (<?= $new_inquiries_count ?>)</a>
    <a href="dashboard.php#unit-list" class="filter-btn" data-dashboard-target="unit-list">🏠 Kelola 15 Unit</a>
    <a href="dashboard.php#akun-penyewa" class="filter-btn" data-dashboard-target="akun-penyewa">👤 Buat Akun Penyewa</a>
</div>

<!-- 1. VERIFIKASI PEMBAYARAN BULAN INI -->
<section id="tagihan" style="background: #fff; border-radius: var(--radius-lg); padding: 1.75rem; border: 1px solid var(--pink-100); box-shadow: var(--shadow-soft); margin-bottom: 2.5rem;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.5rem;">
        <div>
            <h2 style="font-size: 1.35rem; font-weight: 800; color: #831843;">Verifikasi Pembayaran Sewa Bulanan</h2>
            <p style="font-size: 0.85rem; color: #6B7280;">Periode: <strong><?= format_period_id($current_period) ?></strong> (Jatuh tempo setiap tgl 3)</p>
        </div>
        <div>
            <span class="facility-pill" style="font-size: 0.8rem; background: #ECFDF5; color: #065F46;">
                ✔ <?= $lunas_count ?> dari <?= count($current_payments) ?> Unit Sudah Lunas
            </span>
        </div>
    </div>

    <div class="table-responsive">
        <table class="table">
            <thead>
                <tr>
                    <th>Unit & Lokasi</th>
                    <th>Nama Penyewa & WA</th>
                    <th>Nominal</th>
                    <th>Status</th>
                    <th>Bukti / Catatan</th>
                    <th>Aksi Pemilik</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($current_payments)): ?>
                    <tr>
                        <td colspan="6" style="text-align: center; color: #9CA3AF; padding: 2rem;">Belum ada tagihan sewa di periode ini.</td>
                    </tr>
                <?php else: ?>
                    <?php foreach ($current_payments as $p): ?>
                        <tr>
                            <td>
                                <strong><?= escape($p['unit_name']) ?></strong><br>
                                <span style="font-size: 0.75rem; color: #6B7280;">📍 <?= escape($p['location']) ?> (Jatuh tempo tgl <?= $p['due_day'] ?>)</span>
                            </td>
                            <td>
                                <strong><?= escape($p['tenant_name'] ?? 'Penghuni') ?></strong><br>
                                <span style="font-size: 0.8rem; color: #4B5563;">📞 <?= escape($p['tenant_phone'] ?? '-') ?></span>
                            </td>
                            <td>
                                <span style="font-weight: 800; color: #BE185D;"><?= format_rupiah($p['amount']) ?></span>
                            </td>
                            <td>
                                <?php if ($p['status'] === 'lunas'): ?>
                                    <span class="unit-badge-status badge-lunas" style="position: static; font-size: 0.75rem; white-space: nowrap;">Lunas</span>
                                <?php elseif ($p['status'] === 'menunggu_verifikasi'): ?>
                                    <span class="unit-badge-status badge-menunggu" style="position: static; display: inline-flex; align-items: center; white-space: nowrap; font-size: 0.75rem; animation: pulse 2s infinite;">Menunggu Verifikasi</span>
                                <?php else: ?>
                                    <span class="unit-badge-status badge-belum-bayar" style="position: static; font-size: 0.75rem; white-space: nowrap;">Belum Bayar</span>
                                <?php endif; ?>
                            </td>
                            <td style="font-size: 0.85rem; max-width: 200px;">
                                <?php if (!empty($p['proof_image'])): ?>
                                    <a href="<?= escape($p['proof_image']) ?>" target="_blank" rel="noopener">📷 Lihat bukti transfer</a><br>
                                <?php endif; ?>
                                <?= !empty($p['proof_note']) ? escape($p['proof_note']) : (!empty($p['proof_image']) ? '' : '<span style="color:#9CA3AF;">-</span>') ?>
                            </td>
                            <td>
                                <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
                                    <?php if ($p['status'] !== 'lunas'): ?>
                                        <form method="POST" action="dashboard.php" style="display: inline;">
                                            <?= csrf_field() ?>
                                            <input type="hidden" name="mark_paid" value="1">
                                            <input type="hidden" name="payment_id" value="<?= $p['id'] ?>">
                                            <button type="submit" class="btn btn-primary btn-sm" onclick="return confirm('Tandai pembayaran unit ini telah LUNAS?')">
                                                ✔ Tandai Lunas
                                            </button>
                                        </form>

                                        <?php if (!empty($p['tenant_phone'])): ?>
                                            <a href="<?= create_wa_reminder_url($p['tenant_phone'], $p['tenant_name'] ?? 'Penyewa', $p['unit_name'], $p['amount'], format_period_id($p['period'])) ?>" 
                                               target="_blank" class="btn btn-wa btn-sm" title="Kirim Pengingat Tagihan ke WhatsApp Penyewa">
                                                💬 Kirim Pengingat WA
                                            </a>
                                        <?php endif; ?>
                                    <?php else: ?>
                                        <span style="font-size: 0.8rem; color: #059669; font-weight: 600;">✔ Terverifikasi</span>
                                    <?php endif; ?>
                                </div>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</section>

<!-- 2. KELOLA LAPORAN KERUSAKAN -->
<section id="laporan" style="background: #fff; border-radius: var(--radius-lg); padding: 1.75rem; border: 1px solid var(--pink-100); box-shadow: var(--shadow-soft); margin-bottom: 2.5rem;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
        <div>
            <h2 style="font-size: 1.35rem; font-weight: 800; color: #831843;">Kelola Laporan Kerusakan Unit</h2>
            <p style="font-size: 0.85rem; color: #6B7280;">Pantau dan ubah status perbaikan teknisi (Menunggu / Sedang Diproses / Selesai)</p>
        </div>
    </div>

    <div class="table-responsive">
        <table class="table">
            <thead>
                <tr>
                    <th>Pelapor & Unit</th>
                    <th>Jenis</th>
                    <th>Detail Kerusakan</th>
                    <th>Status Saat Ini</th>
                    <th>Tindakan / Update Status</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($reports_list)): ?>
                    <tr>
                        <td colspan="5" style="text-align: center; color: #9CA3AF; padding: 2rem;">Tidak ada laporan kerusakan. Semua unit aman.</td>
                    </tr>
                <?php else: ?>
                    <?php foreach ($reports_list as $rep): ?>
                        <tr>
                            <td>
                                <strong><?= escape($rep['reporter_name']) ?></strong><br>
                                <span style="font-size: 0.8rem; color: #6B7280;"><?= escape($rep['unit_name']) ?></span><br>
                                <a href="https://wa.me/<?= format_phone_whatsapp($rep['reporter_phone']) ?>" target="_blank" style="font-size: 0.78rem; color: #059669; text-decoration: none;">
                                    💬 WA: <?= escape($rep['reporter_phone']) ?>
                                </a>
                            </td>
                            <td>
                                <span class="facility-pill" style="font-size: 0.75rem;">
                                    <?= escape($rep['type']) ?>
                                </span>
                            </td>
                            <td style="max-width: 250px; font-size: 0.85rem;">
                                <?= escape($rep['description']) ?>
                                <?php if (!empty($rep['admin_note'])): ?>
                                    <div style="margin-top: 0.4rem; padding: 4px 8px; background: #F3F4F6; border-radius: 4px; font-size: 0.78rem; color: #374151;">
                                        <strong>Catatan Herachan:</strong> <?= escape($rep['admin_note']) ?>
                                    </div>
                                <?php endif; ?>
                            </td>
                            <td>
                                <?php if ($rep['status'] === 'Selesai'): ?>
                                    <span class="unit-badge-status badge-lunas" style="position: static; font-size: 0.75rem; white-space: nowrap;">Selesai</span>
                                <?php elseif ($rep['status'] === 'Sedang Diproses'): ?>
                                    <span class="unit-badge-status badge-menunggu" style="position: static; display: inline-flex; align-items: center; white-space: nowrap; font-size: 0.75rem;">Sedang Diproses</span>
                                <?php else: ?>
                                    <span class="unit-badge-status badge-belum-bayar" style="position: static; font-size: 0.75rem; white-space: nowrap;">Menunggu</span>
                                <?php endif; ?>
                            </td>
                            <td>
                                <form method="POST" action="dashboard.php" style="display: flex; flex-direction: column; gap: 0.4rem;">
                                    <?= csrf_field() ?>
                                    <input type="hidden" name="update_report_status" value="1">
                                    <input type="hidden" name="report_id" value="<?= $rep['id'] ?>">

                                    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem;">
                                        <select name="status" class="form-control" style="font-size: 0.8rem; padding: 0.3rem 0.5rem;">
                                            <option value="Menunggu" <?= $rep['status'] === 'Menunggu' ? 'selected' : '' ?>>Menunggu</option>
                                            <option value="Sedang Diproses" <?= $rep['status'] === 'Sedang Diproses' ? 'selected' : '' ?>>Sedang Diproses</option>
                                            <option value="Selesai" <?= $rep['status'] === 'Selesai' ? 'selected' : '' ?>>Selesai</option>
                                        </select>
                                        <button type="submit" class="btn btn-primary btn-sm">Simpan</button>
                                    </div>
                                    <input type="text" name="admin_note" class="form-control" placeholder="Tulis catatan tukang/teknisi..." value="<?= escape($rep['admin_note'] ?? '') ?>" style="font-size: 0.78rem; padding: 0.3rem 0.5rem;">
                                </form>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</section>

<!-- 3. PESAN TANYA KETERSEDIAAN DARI CALON PENYEWA -->
<section id="pesan" style="background: #fff; border-radius: var(--radius-lg); padding: 1.75rem; border: 1px solid var(--pink-100); box-shadow: var(--shadow-soft); margin-bottom: 2.5rem;">
    <h2 style="font-size: 1.35rem; font-weight: 800; color: #831843; margin-bottom: 0.25rem;">
        Pertanyaan & Permintaan Survei Calon Penyewa
    </h2>
    <p style="font-size: 0.85rem; color: #6B7280; margin-bottom: 1.25rem;">
        Pesan yang dikirimkan oleh tamu/calon penyewa melalui formulir website.
    </p>

    <div class="table-responsive">
        <table class="table">
            <thead>
                <tr>
                    <th>Pengirim</th>
                    <th>Minat Unit / Wilayah</th>
                    <th>Isi Pesan</th>
                    <th>Status</th>
                    <th>Aksi</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($inquiries_list)): ?>
                    <tr>
                        <td colspan="5" style="text-align: center; color: #9CA3AF; padding: 2rem;">Belum ada pesan pertanyaan dari calon penyewa.</td>
                    </tr>
                <?php else: ?>
                    <?php foreach ($inquiries_list as $inq): ?>
                        <tr>
                            <td>
                                <strong><?= escape($inq['name']) ?></strong><br>
                                <a href="https://wa.me/<?= format_phone_whatsapp($inq['phone']) ?>" target="_blank" style="color: #059669; font-size: 0.85rem; text-decoration: none; font-weight: 600;">
                                    💬 <?= escape($inq['phone']) ?>
                                </a>
                                <?php if (!empty($inq['email'])): ?>
                                    <br><span style="font-size: 0.75rem; color: #6B7280;"><?= escape($inq['email']) ?></span>
                                <?php endif; ?>
                            </td>
                            <td>
                                <span class="facility-pill"><?= escape($inq['unit_interest']) ?></span>
                            </td>
                            <td style="max-width: 300px; font-size: 0.88rem;">
                                <?= escape($inq['message']) ?><br>
                                <span style="font-size: 0.72rem; color: #9CA3AF;"><?= format_date_id($inq['created_at']) ?></span>
                            </td>
                            <td>
                                <?php if ($inq['status'] === 'sudah_dibalas'): ?>
                                    <span class="unit-badge-status badge-lunas" style="position: static; font-size: 0.75rem; white-space: nowrap;">Sudah Dibalas</span>
                                <?php else: ?>
                                    <span class="unit-badge-status badge-belum-bayar" style="position: static; font-size: 0.75rem; white-space: nowrap;">Belum Dibalas</span>
                                <?php endif; ?>
                            </td>
                            <td>
                                <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem;">
                                    <a href="https://wa.me/<?= format_phone_whatsapp($inq['phone']) ?>?text=<?= rawurlencode("Halo Kak " . $inq['name'] . ", saya Herachan merespons pesan survei kontrakan...") ?>" 
                                       target="_blank" class="btn btn-wa btn-sm">
                                        Balas via WA
                                    </a>
                                    <?php if ($inq['status'] !== 'sudah_dibalas'): ?>
                                        <form method="POST" action="dashboard.php" style="display: inline;">
                                            <?= csrf_field() ?>
                                            <input type="hidden" name="mark_inquiry_replied" value="1">
                                            <input type="hidden" name="inquiry_id" value="<?= $inq['id'] ?>">
                                            <button type="submit" class="btn btn-outline btn-sm">Tandai Selesai</button>
                                        </form>
                                    <?php endif; ?>
                                </div>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</section>

<!-- 4. KELOLA 15 UNIT KONTRAKAN (TAMBAH / EDIT / HAPUS) -->
<section id="unit-list" style="background: #fff; border-radius: var(--radius-lg); padding: 1.75rem; border: 1px solid var(--pink-100); box-shadow: var(--shadow-soft); margin-bottom: 2.5rem;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.5rem;">
        <div>
            <h2 style="font-size: 1.35rem; font-weight: 800; color: #831843;">Kelola 15 Unit Kontrakan Herachan</h2>
            <p style="font-size: 0.85rem; color: #6B7280;">Update status ketersediaan, ubah harga, penghuni, atau fasilitas unit.</p>
        </div>
        <a href="unit_edit.php" class="btn btn-primary btn-sm">+ Tambah Unit Baru</a>
    </div>

    <div class="table-responsive">
        <table class="table">
            <thead>
                <tr>
                    <th>Foto</th>
                    <th>Nama Unit & Wilayah</th>
                    <th>Harga / Bln</th>
                    <th>Status</th>
                    <th>Penyewa & WA</th>
                    <th>Jatuh Tempo</th>
                    <th>Aksi</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($units_list as $u): ?>
                    <tr>
                        <td style="width: 70px;">
                            <img src="<?= escape($u['image']) ?>" alt="<?= escape($u['name']) ?>" style="width: 60px; height: 45px; object-fit: cover; border-radius: 6px;" onerror="this.src='assets/images/rt015_tingkat.jpg'">
                        </td>
                        <td>
                            <strong><?= escape($u['name']) ?></strong><br>
                            <span style="font-size: 0.75rem; color: #6B7280;">📍 <?= escape($u['location']) ?> &bull; <?= escape($u['floor_type']) ?></span>
                        </td>
                        <td><span style="font-weight: 700; color: #BE185D;"><?= format_rupiah($u['price']) ?></span></td>
                        <td>
                            <span class="unit-badge-status <?= $u['status'] === 'tersedia' ? 'badge-tersedia' : 'badge-terisi' ?>" style="position: static; font-size: 0.75rem;">
                                <?= $u['status'] === 'tersedia' ? 'Tersedia' : 'Terisi' ?>
                            </span>
                        </td>
                        <td style="font-size: 0.85rem;">
                            <?= !empty($u['tenant_name']) ? escape($u['tenant_name']) : '<span style="color:#9CA3AF;">-</span>' ?><br>
                            <span style="font-size: 0.75rem; color: #6B7280;"><?= escape($u['tenant_phone'] ?? '') ?></span>
                        </td>
                        <td>Tgl <?= $u['due_day'] ?></td>
                        <td>
                            <div style="display: flex; gap: 0.35rem;">
                                <a href="unit_edit.php?id=<?= $u['id'] ?>" class="btn btn-yellow btn-sm">Edit</a>
                                <form method="POST" action="dashboard.php" style="display: inline;" onsubmit="return confirm('Hapus unit <?= escape($u['name']) ?>?')">
                                    <?= csrf_field() ?>
                                    <input type="hidden" name="delete_unit" value="1">
                                    <input type="hidden" name="unit_id" value="<?= $u['id'] ?>">
                                    <button type="submit" class="btn btn-outline btn-sm" style="color: #DC2626; border-color: #FCA5A5;">Hapus</button>
                                </form>
                            </div>
                        </td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</section>

<!-- 5. FORM KHUSUS PEMILIK: BUAT AKUN PENYEWA BARU -->
<section id="akun-penyewa" class="form-card" style="margin: 0; max-width: none; border-color: var(--butter-300); background: #FFFDF8;">
    <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
        <span style="font-size: 1.5rem;">👤</span>
        <h2 style="font-size: 1.35rem; font-weight: 800; color: #854D0E;">
            Form Pendaftaran Akun Penyewa Baru
        </h2>
    </div>
    <p style="font-size: 0.88rem; color: #78350F; margin-bottom: 1.5rem;">
        <em>Sesuai aturan keamanan Roomify: Hanya Pemilik (Herachan) yang berhak membuatkan akun penyewa baru saat ada penghuni yang mulai kontrak.</em>
    </p>

    <form method="POST" action="dashboard.php">
        <?= csrf_field() ?>
        <input type="hidden" name="create_tenant_account" value="1">

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
            <div class="form-group">
                <label class="form-label">Nama Lengkap Penyewa *</label>
                <input type="text" name="tenant_name" class="form-control" required placeholder="Contoh: Budi Santoso">
            </div>

            <div class="form-group">
                <label class="form-label">Email untuk Masuk (Login) *</label>
                <input type="email" name="tenant_email" class="form-control" required placeholder="Contoh: budi@example.com">
            </div>

            <div class="form-group">
                <label class="form-label">Kata Sandi (Password Awal) *</label>
                <input type="text" name="tenant_password" class="form-control" required placeholder="Contoh: budi123">
            </div>

            <div class="form-group">
                <label class="form-label">Nomor WhatsApp Penyewa *</label>
                <input type="text" name="tenant_phone" class="form-control" required placeholder="Contoh: 081387654321">
            </div>
        </div>

        <div class="form-group">
            <label class="form-label">Tautkan ke Unit Kontrakan *</label>
            <select name="unit_id" class="form-control" required>
                <option value="">-- Pilih Unit Kontrakan yang Ditempati --</option>
                <?php foreach ($units_list as $u): ?>
                    <option value="<?= $u['id'] ?>">
                        <?= escape($u['name']) ?> (<?= format_rupiah($u['price']) ?>/bln) - [Status: <?= $u['status'] ?>]
                    </option>
                <?php endforeach; ?>
            </select>
            <small style="color: #6B7280; font-size: 0.78rem;">Unit yang dipilih otomatis akan berubah statusnya menjadi "Terisi" dan tertaut pada akun penyewa.</small>
        </div>

        <button type="submit" class="btn btn-yellow" style="padding: 0.75rem 2rem; font-weight: 700;">
            🚀 Buat Akun Penyewa & Simpan
        </button>
    </form>
</section>

<script>
// Navigasi dashboard pemilik: pastikan tab pembayaran/laporan selalu menuju bagian yang tepat.
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-dashboard-target]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var targetId = link.getAttribute('data-dashboard-target');
      var target = document.getElementById(targetId);
      if (target) {
        event.preventDefault();
        history.replaceState(null, '', 'dashboard.php#' + targetId);
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
  if (window.location.hash) {
    var initialTarget = document.getElementById(window.location.hash.slice(1));
    if (initialTarget) setTimeout(function () {
      initialTarget.scrollIntoView({ behavior: 'auto', block: 'start' });
    }, 100);
  }
});
</script>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
