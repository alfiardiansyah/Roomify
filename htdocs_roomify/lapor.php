<?php
/**
 * ===================================================================
 * Roomify - Kontrakan Herachan
 * File: lapor.php
 * Form Lapor Kerusakan & Riwayat Status Laporan Penyewa
 * ===================================================================
 */

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/functions.php';

// Wajib login
require_login();

// Jika Pemilik, arahkan ke dashboard kelola laporan
if (is_owner()) {
    header('Location: dashboard.php#laporan');
    exit;
}

$user = current_user();
$unit = null;

if ($pdo && !empty($user['unit_id'])) {
    $stmtU = $pdo->prepare("SELECT * FROM units WHERE id = ?");
    $stmtU->execute([$user['unit_id']]);
    $unit = $stmtU->fetch();
}

// PROSES SUBMIT LAPORAN KERUSAKAN
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['submit_report'])) {
    verify_csrf();

    $reporter_name = trim($_POST['reporter_name'] ?? '');
    $reporter_phone = trim($_POST['reporter_phone'] ?? '');
    $unit_name = trim($_POST['unit_name'] ?? ($unit['name'] ?? ''));
    $type = $_POST['type'] ?? 'Air';
    $description = trim($_POST['description'] ?? '');

    $allowed_types = ['Air', 'Listrik', 'Kunci', 'Lainnya'];
    if (!in_array($type, $allowed_types)) {
        $type = 'Air';
    }

    if (empty($reporter_name) || empty($reporter_phone) || empty($description)) {
        set_flash('danger', 'Mohon lengkapi seluruh kolom formulir laporan kerusakan.');
    } else {
        try {
            $stmtR = $pdo->prepare("INSERT INTO reports (user_id, reporter_name, reporter_phone, unit_name, type, description, status) 
                                   VALUES (?, ?, ?, ?, ?, ?, 'Menunggu')");
            $stmtR->execute([$user['id'], $reporter_name, $reporter_phone, $unit_name, $type, $description]);
            set_flash('success', 'Laporan kerusakan berhasil dikirim! Herachan akan segera mengecek dan menindaklanjuti.');
            header('Location: lapor.php');
            exit;
        } catch (PDOException $e) {
            set_flash('danger', 'Gagal mengirim laporan: ' . $e->getMessage());
        }
    }
}

// Ambil riwayat laporan milik user ini
$my_reports = [];
if ($pdo) {
    try {
        $stmtMy = $pdo->prepare("SELECT * FROM reports WHERE user_id = ? ORDER BY id DESC");
        $stmtMy->execute([$user['id']]);
        $my_reports = $stmtMy->fetchAll();
    } catch (PDOException $e) {
        $my_reports = [];
    }
}

$page_title = 'Lapor Kerusakan';
require_once __DIR__ . '/includes/header.php';
?>

<div style="margin-bottom: 2rem;">
    <h1 style="font-size: 2rem; font-weight: 800; color: #1F2937; margin-bottom: 0.5rem;">Layanan Lapor Kerusakan Unit</h1>
    <p style="color: #6B7280; font-size: 0.95rem;">
        Ada kendala fasilitas seperti air mampet, kran bocor, korsleting listrik, atau kunci rusak? Laporkan langsung ke Herachan di sini.
    </p>
</div>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 2rem; margin-bottom: 3rem;">
    
    <!-- FORMULIR LAPOR KERUSAKAN -->
    <div class="form-card" style="margin: 0; max-width: none;">
        <h3 style="font-size: 1.3rem; font-weight: 800; color: #831843; margin-bottom: 0.4rem;">
            📝 Formulir Kerusakan Baru
        </h3>
        <p style="font-size: 0.88rem; color: #6B7280; margin-bottom: 1.5rem;">
            Petugas pemeliharaan kontrakan siap membantu perbaikan secepatnya.
        </p>

        <form method="POST" action="lapor.php">
            <?= csrf_field() ?>
            <input type="hidden" name="submit_report" value="1">

            <div class="form-group">
                <label class="form-label">Nama Pelapor / Penyewa *</label>
                <input type="text" name="reporter_name" class="form-control" value="<?= escape($user['name']) ?>" required>
            </div>

            <div class="form-group">
                <label class="form-label">Nomor WhatsApp yang Bisa Dihubungi *</label>
                <input type="text" name="reporter_phone" class="form-control" value="<?= escape($user['phone']) ?>" required placeholder="Contoh: 081387654321">
            </div>

            <div class="form-group">
                <label class="form-label">Unit Kontrakan *</label>
                <input type="text" name="unit_name" class="form-control" value="<?= escape($unit['name'] ?? 'Unit Kontrakan') ?>" readonly style="background-color: #F3F4F6;">
            </div>

            <div class="form-group">
                <label class="form-label">Jenis Kerusakan Fasilitas *</label>
                <select name="type" class="form-control" required>
                    <option value="Air">🚰 Air (Kran bocor, jetpump mati, pipa, saluran mampet)</option>
                    <option value="Listrik">⚡ Listrik (Meteran token error, saklar rusak, bohlam putus)</option>
                    <option value="Kunci">🔑 Kunci & Pintu (Grendel macet, kunci patah, engsel lepas)</option>
                    <option value="Lainnya">🛠️ Fasilitas Lainnya (Atap bocor, genteng, dinding, dll)</option>
                </select>
            </div>

            <div class="form-group">
                <label class="form-label">Deskripsi Rinci Kerusakan *</label>
                <textarea name="description" class="form-control" rows="4" placeholder="Jelaskan bagian mana yang rusak dan sejak kapan kendala terjadi..." required></textarea>
            </div>

            <button type="submit" class="btn btn-primary btn-block">
                🚀 Kirim Laporan Kerusakan
            </button>
        </form>
    </div>

    <!-- PANDUAN & RESPON CEPAT -->
    <div>
        <div style="background: #fff; border-radius: var(--radius-lg); padding: 1.75rem; border: 1px solid var(--butter-200); box-shadow: var(--shadow-soft); margin-bottom: 1.5rem;">
            <h4 style="font-size: 1.1rem; font-weight: 800; color: #854D0E; margin-bottom: 0.75rem;">
                💡 Alur Penanganan Kerusakan:
            </h4>
            <div style="display: flex; flex-direction: column; gap: 0.75rem; font-size: 0.88rem; color: #4B5563;">
                <div style="display: flex; gap: 0.75rem; align-items: flex-start;">
                    <span style="background: var(--butter-200); color: var(--butter-900); font-weight: bold; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; flex-shrink: 0;">1</span>
                    <div><strong>Laporan Diterima (Menunggu):</strong> Herachan mengecek laporan dan menghubungi teknisi/tukang langganan.</div>
                </div>
                <div style="display: flex; gap: 0.75rem; align-items: flex-start;">
                    <span style="background: var(--butter-200); color: var(--butter-900); font-weight: bold; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; flex-shrink: 0;">2</span>
                    <div><strong>Sedang Diproses:</strong> Teknisi menuju lokasi kontrakan atau sedang melakukan perbaikan fisik.</div>
                </div>
                <div style="display: flex; gap: 0.75rem; align-items: flex-start;">
                    <span style="background: var(--butter-200); color: var(--butter-900); font-weight: bold; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; flex-shrink: 0;">3</span>
                    <div><strong>Selesai:</strong> Fasilitas telah berfungsi normal kembali tanpa dipungut biaya perbaikan untuk kerusakan wajar.</div>
                </div>
            </div>
        </div>

        <div style="background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: var(--radius-lg); padding: 1.5rem;">
            <h4 style="font-size: 1rem; font-weight: 700; color: #1E40AF; margin-bottom: 0.4rem;">🚨 Keadaan Darurat?</h4>
            <p style="font-size: 0.85rem; color: #1E3A8A; margin-bottom: 0.75rem;">
                Jika terjadi pipa jebol bertekanan tinggi atau percikan api darurat, matikan MCB utama dan hubungi Herachan langsung via telepon/WhatsApp.
            </p>
            <a href="https://wa.me/<?= format_phone_whatsapp(OWNER_PHONE) ?>" target="_blank" class="btn btn-wa btn-sm">
                💬 Telepon / WA Darurat (<?= OWNER_PHONE_DISPLAY ?>)
            </a>
        </div>
    </div>
</div>

<!-- DAFTAR STATUS LAPORAN KERUSAKAN SAYA -->
<div style="background: #fff; border-radius: var(--radius-lg); padding: 1.75rem; border: 1px solid var(--pink-100); box-shadow: var(--shadow-soft);">
    <h3 style="font-size: 1.25rem; font-weight: 800; color: #1F2937; margin-bottom: 1rem;">
        Status Laporan Kerusakan Saya
    </h3>

    <div class="table-responsive">
        <table class="table">
            <thead>
                <tr>
                    <th>Waktu Lapor</th>
                    <th>Jenis</th>
                    <th>Deskripsi Kendala</th>
                    <th>Status Perbaikan</th>
                    <th>Catatan dari Pemilik (Herachan)</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($my_reports)): ?>
                    <tr>
                        <td colspan="5" style="text-align: center; color: #9CA3AF; padding: 2.5rem;">
                            Belum ada riwayat laporan kerusakan. Semua fasilitas unit Anda dalam kondisi baik.
                        </td>
                    </tr>
                <?php else: ?>
                    <?php foreach ($my_reports as $r): ?>
                        <tr>
                            <td style="white-space: nowrap; font-size: 0.85rem;">
                                <?= format_date_id($r['created_at']) ?>
                            </td>
                            <td>
                                <span class="facility-pill" style="font-size: 0.75rem;">
                                    <?php 
                                    if ($r['type'] === 'Air') echo '🚰 Air';
                                    elseif ($r['type'] === 'Listrik') echo '⚡ Listrik';
                                    elseif ($r['type'] === 'Kunci') echo '🔑 Kunci';
                                    else echo '🛠️ Lainnya';
                                    ?>
                                </span>
                            </td>
                            <td style="max-width: 300px; font-size: 0.88rem;">
                                <?= escape($r['description']) ?>
                            </td>
                            <td>
                                <?php if ($r['status'] === 'Selesai'): ?>
                                    <span class="unit-badge-status badge-lunas" style="position: static; font-size: 0.75rem;">Selesai</span>
                                <?php elseif ($r['status'] === 'Sedang Diproses'): ?>
                                    <span class="unit-badge-status badge-menunggu" style="position: static; display: inline-flex; align-items: center; white-space: nowrap; font-size: 0.75rem;">Sedang Diproses</span>
                                <?php else: ?>
                                    <span class="unit-badge-status badge-belum-bayar" style="position: static; font-size: 0.75rem;">Menunggu</span>
                                <?php endif; ?>
                            </td>
                            <td style="font-size: 0.85rem; color: #4B5563;">
                                <?= !empty($r['admin_note']) ? escape($r['admin_note']) : '<span style="color:#9CA3AF; font-style:italic;">Belum ada catatan</span>' ?>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
