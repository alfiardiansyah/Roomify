<?php
/**
 * ===================================================================
 * Roomify - Kontrakan Herachan
 * File: pembayaran.php
 * Halaman Pembayaran Sewa untuk Penyewa & Verifikasi
 * ===================================================================
 */

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/functions.php';

// Wajib login
require_login();

// Jika Pemilik yang membuka halaman ini, arahkan ke dashboard pembayaran
if (is_owner()) {
    header('Location: dashboard.php#tagihan');
    exit;
}

$user = current_user();
$unit = null;
$active_payment = null;
$payment_history = [];

// Pastikan kolom untuk foto bukti transfer tersedia tanpa perlu impor ulang database.
if ($pdo) {
    try { $pdo->exec("ALTER TABLE payments ADD COLUMN proof_image VARCHAR(255) NULL"); } catch (PDOException $e) { /* Kolom sudah tersedia. */ }
}

if ($pdo) {
    // Ambil data unit penyewa
    if (!empty($user['unit_id'])) {
        $stmtU = $pdo->prepare("SELECT * FROM units WHERE id = ?");
        $stmtU->execute([$user['unit_id']]);
        $unit = $stmtU->fetch();
    }

    // Ambil tagihan periode aktif (misal 2026-10)
    $current_period = date('Y-m');
    if ($unit) {
        $stmtP = $pdo->prepare("SELECT * FROM payments WHERE unit_id = ? AND period = ?");
        $stmtP->execute([$unit['id'], $current_period]);
        $active_payment = $stmtP->fetch();

        // Jika tagihan periode ini belum ada di tabel, buatkan otomatis
        if (!$active_payment) {
            $stmtInsert = $pdo->prepare("INSERT INTO payments (unit_id, user_id, period, amount, status) VALUES (?, ?, ?, ?, 'belum_bayar')");
            $stmtInsert->execute([$unit['id'], $user['id'], $current_period, $unit['price']]);
            
            $stmtP->execute([$unit['id'], $current_period]);
            $active_payment = $stmtP->fetch();
        }

        // Ambil riwayat pembayaran sebelumnya
        $stmtH = $pdo->prepare("SELECT * FROM payments WHERE unit_id = ? ORDER BY period DESC");
        $stmtH->execute([$unit['id']]);
        $payment_history = $stmtH->fetchAll();
    }
}

// PROSES KONFIRMASI TELAH TRANSFER
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['confirm_transfer'])) {
    verify_csrf();

    $payment_id = (int)($_POST['payment_id'] ?? 0);
    $proof_note = trim($_POST['proof_note'] ?? '');
    $payment_date = date('Y-m-d');
    $proof_image = null;

    if ($active_payment && (int)$active_payment['id'] === $payment_id) {
        try {
            if (empty($_FILES['proof_image']) || $_FILES['proof_image']['error'] !== UPLOAD_ERR_OK) {
                throw new RuntimeException('Silakan pilih foto atau screenshot bukti transfer terlebih dahulu.');
            }
            if ($_FILES['proof_image']['size'] > 5 * 1024 * 1024) {
                throw new RuntimeException('Ukuran foto maksimal 5 MB.');
            }
            $imageInfo = @getimagesize($_FILES['proof_image']['tmp_name']);
            if (!$imageInfo || !in_array($imageInfo['mime'], ['image/jpeg', 'image/png', 'image/webp'], true)) {
                throw new RuntimeException('Bukti harus berupa gambar JPG, PNG, atau WEBP.');
            }
            $uploadDir = __DIR__ . '/uploads/bukti_transfer';
            if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
                throw new RuntimeException('Folder penyimpanan bukti transfer tidak dapat dibuat.');
            }
            $extension = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$imageInfo['mime']];
            $fileName = 'bukti_' . $payment_id . '_' . bin2hex(random_bytes(8)) . '.' . $extension;
            if (!move_uploaded_file($_FILES['proof_image']['tmp_name'], $uploadDir . '/' . $fileName)) {
                throw new RuntimeException('Foto bukti transfer gagal disimpan.');
            }
            $proof_image = 'uploads/bukti_transfer/' . $fileName;
            $stmtUp = $pdo->prepare("UPDATE payments SET status = 'menunggu_verifikasi', payment_date = ?, proof_note = ?, proof_image = ?, user_id = ? WHERE id = ?");
            $stmtUp->execute([$payment_date, $proof_note, $proof_image, $user['id'], $payment_id]);
            set_flash('success', 'Bukti transfer berhasil dikirim! Menunggu verifikasi oleh Herachan.');
            header('Location: pembayaran.php');
            exit;
        } catch (Throwable $e) {
            set_flash('danger', 'Gagal mengirim bukti transfer: ' . $e->getMessage());
        }
    }
}

$page_title = 'Pembayaran Sewa';
require_once __DIR__ . '/includes/header.php';

$due_info = check_due_date_status($unit['due_day'] ?? 3);
?>

<div style="margin-bottom: 2rem;">
    <h1 style="font-size: 2rem; font-weight: 800; color: #1F2937; margin-bottom: 0.5rem;">Informasi & Pembayaran Sewa</h1>
    <p style="color: #6B7280; font-size: 0.95rem;">
        Kelola tagihan bulanan unit kontrakan Anda dengan mudah, aman, dan transparan.
    </p>
</div>

<?php if (!$unit): ?>
    <div class="alert alert-warning">
        Akun Anda belum terhubung dengan nomor unit kontrakan. Silakan hubungi Herachan untuk menautkan unit Anda.
    </div>
<?php else: ?>

    <!-- BANNER PENGINGAT JATUH TEMPO OTOMATIS (H-7) -->
    <?php if ($active_payment && $active_payment['status'] !== 'lunas'): ?>
        <?php if ($due_info['is_due_soon'] || $due_info['is_overdue']): ?>
            <div class="due-reminder-banner">
                <div class="due-reminder-content">
                    <h4>
                        <span>🔔</span> Pengingat Jatuh Tempo Pembayaran
                        <span class="badge-belum-bayar" style="font-size: 0.72rem; padding: 2px 8px; border-radius: 9999px;">
                            <?= $due_info['is_overdue'] ? 'Hari Ini Jatuh Tempo!' : 'Kurang ' . $due_info['days_left'] . ' Hari Lagi' ?>
                        </span>
                    </h4>
                    <p>
                        Tagihan sewa unit <strong><?= escape($unit['name']) ?></strong> untuk periode <strong><?= format_period_id($active_payment['period']) ?></strong> jatuh tempo setiap tanggal <strong><?= $due_info['due_day'] ?></strong> tiap bulan. Mohon lakukan transfer tepat waktu ya!
                    </p>
                </div>
            </div>
        <?php endif; ?>
    <?php endif; ?>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 2rem; margin-bottom: 3rem;">
        
        <!-- KARTU TAGIHAN AKTIF -->
        <div style="background: #fff; border-radius: var(--radius-lg); padding: 1.75rem; border: 1px solid var(--pink-200); box-shadow: var(--shadow-soft);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                <span style="font-size: 0.8rem; font-weight: 700; color: #BE185D; background: var(--pink-100); padding: 3px 10px; border-radius: 9999px;">
                    Periode: <?= format_period_id($active_payment['period'] ?? date('Y-m')) ?>
                </span>
                
                <?php if ($active_payment['status'] === 'lunas'): ?>
                    <span class="unit-badge-status badge-lunas" style="position: static;">Sudah Lunas</span>
                <?php elseif ($active_payment['status'] === 'menunggu_verifikasi'): ?>
                    <span class="unit-badge-status badge-menunggu" style="position: static; display: inline-flex; align-items: center; white-space: nowrap;">Menunggu Verifikasi</span>
                <?php else: ?>
                    <span class="unit-badge-status badge-belum-bayar" style="position: static;">Belum Bayar</span>
                <?php endif; ?>
            </div>

            <h3 style="font-size: 1.25rem; font-weight: 800; color: #1F2937; margin-bottom: 0.25rem;">
                <?= escape($unit['name']) ?>
            </h3>
            <p style="font-size: 0.85rem; color: #6B7280; margin-bottom: 1.25rem;">
                Penyewa: <strong><?= escape($user['name']) ?></strong> &bull; Jatuh tempo tgl <strong><?= $unit['due_day'] ?></strong> tiap bulan
            </p>

            <div style="background: var(--pink-50); border: 1px solid var(--pink-200); border-radius: var(--radius-md); padding: 1.25rem; margin-bottom: 1.5rem; text-align: center;">
                <div style="font-size: 0.85rem; color: #6B7280; font-weight: 600;">Jumlah yang Harus Dibayar:</div>
                <div style="font-size: 2rem; font-weight: 800; color: #BE185D; margin: 0.25rem 0;">
                    <?= format_rupiah($active_payment['amount'] ?? $unit['price']) ?>
                </div>
                <div style="font-size: 0.8rem; color: #4B5563;">
                    Dibayar setiap 1 bulan sekali
                </div>
            </div>

            <?php if ($active_payment['status'] === 'lunas'): ?>
                <div style="background: #ECFDF5; border: 1px solid #A7F3D0; padding: 1rem; border-radius: var(--radius-md); text-align: center; color: #065F46; font-size: 0.9rem;">
                    🎉 <strong>Terima Kasih!</strong> Pembayaran sewa periode ini telah diverifikasi dan lunas pada <?= format_date_id($active_payment['verified_at'] ?? $active_payment['payment_date']) ?>.
                </div>
            <?php elseif ($active_payment['status'] === 'menunggu_verifikasi'): ?>
                <div style="background: #EFF6FF; border: 1px solid #BFDBFE; padding: 1rem; border-radius: var(--radius-md); text-align: center; color: #1E40AF; font-size: 0.9rem; margin-bottom: 1rem;">
                    ⏳ <strong>Menunggu Verifikasi:</strong> Konfirmasi Anda telah kami terima. Herachan sedang memeriksa mutasi rekening.
                </div>
                <a href="<?= create_wa_reminder_url(OWNER_PHONE, 'Herachan', $unit['name'], $active_payment['amount'], format_period_id($active_payment['period'])) ?>" target="_blank" class="btn btn-wa btn-block">
                    💬 Chat Pemilik via WA
                </a>
            <?php else: ?>
                <!-- FORM KONFIRMASI TELAH TRANSFER -->
                <form method="POST" action="pembayaran.php" enctype="multipart/form-data">
                    <?= csrf_field() ?>
                    <input type="hidden" name="confirm_transfer" value="1">
                    <input type="hidden" name="payment_id" value="<?= $active_payment['id'] ?>">

                    <div class="form-group">
                        <label class="form-label" for="proof_image">Foto / Screenshot Bukti Transfer:</label>
                        <input type="file" id="proof_image" name="proof_image" class="form-control" accept="image/jpeg,image/png,image/webp" required>
                        <small style="display:block; margin-top:.5rem; color:#6B7280;">Unggah screenshot transaksi yang menunjukkan transfer berhasil. Format JPG, PNG, atau WEBP, maksimal 5 MB.</small>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Catatan tambahan (opsional):</label>
                        <input type="text" name="proof_note" class="form-control" placeholder="Contoh: Transfer via m-BCA pukul 14.30">
                    </div>

                    <button type="submit" class="btn btn-primary btn-block" onclick="return confirm('Apakah Anda yakin sudah melakukan transfer ke rekening resmi?')">
                        ✅ Konfirmasi Telah Transfer
                    </button>
                </form>
            <?php endif; ?>
        </div>

        <!-- INSTRUKSI TRANSFER RESMI -->
        <div style="background: #fff; border-radius: var(--radius-lg); padding: 1.75rem; border: 1px solid var(--butter-200); box-shadow: var(--shadow-soft);">
            <h3 style="font-size: 1.25rem; font-weight: 800; color: #854D0E; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                <span>🏦</span> Rekening Resmi Pembayaran
            </h3>

            <div style="background: var(--butter-50); border: 1px solid var(--butter-300); border-radius: var(--radius-md); padding: 1.25rem; margin-bottom: 1.5rem;">
                <div style="font-size: 0.85rem; color: #78350F; font-weight: 600;">Bank Tujuan:</div>
                <div style="font-size: 1.3rem; font-weight: 800; color: #1F2937;"><?= escape(BANK_NAME) ?></div>
                
                <div style="font-size: 0.85rem; color: #78350F; font-weight: 600; margin-top: 0.75rem;">Nomor Rekening:</div>
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin-top: 0.2rem;">
                    <span style="font-size: 1.5rem; font-weight: 800; letter-spacing: 1px; color: #1F2937;">
                        <?= escape(BANK_ACCOUNT_DISPLAY) ?>
                    </span>
                    <button type="button" onclick="salinRekening('<?= escape(BANK_ACCOUNT_NO) ?>')" class="btn btn-yellow btn-sm" title="Klik untuk menyalin nomor rekening">
                        📋 Salin Rekening
                    </button>
                </div>

                <div style="font-size: 0.85rem; color: #78350F; font-weight: 600; margin-top: 0.75rem;">Atas Nama Pemilik:</div>
                <div style="font-size: 1.1rem; font-weight: 700; color: #1F2937;">
                    <?= escape(BANK_ACCOUNT_HOLDER) ?>
                </div>
            </div>

            <h4 style="font-size: 0.95rem; font-weight: 700; color: #374151; margin-bottom: 0.5rem;">Langkah-Langkah Pembayaran:</h4>
            <ol style="font-size: 0.88rem; color: #4B5563; padding-left: 1.25rem; display: flex; flex-direction: column; gap: 0.4rem;">
                <li>Transfer sejumlah nominal sewa ke rekening BCA di atas melalui ATM, m-Banking, atau Internet Banking.</li>
                <li>Simpan bukti struk / screenshot transaksi transfer Anda.</li>
                <li>Klik tombol <strong>"Konfirmasi Telah Transfer"</strong> di sebelah kiri dan masukkan catatan nama pengirim.</li>
                <li>Pemilik (Herachan) akan memverifikasi dalam waktu 1x24 jam.</li>
            </ol>
        </div>
    </div>

    <!-- TABEL RIWAYAT PEMBAYARAN -->
    <div style="background: #fff; border-radius: var(--radius-lg); padding: 1.75rem; border: 1px solid var(--pink-100); box-shadow: var(--shadow-soft);">
        <h3 style="font-size: 1.25rem; font-weight: 800; color: #1F2937; margin-bottom: 1rem;">
            Riwayat Pembayaran Bulanan Saya
        </h3>

        <div class="table-responsive">
            <table class="table">
                <thead>
                    <tr>
                        <th>Periode</th>
                        <th>Nominal</th>
                        <th>Status</th>
                        <th>Tanggal Bayar</th>
                        <th>Keterangan / Catatan</th>
                    </tr>
                </thead>
                <tbody>
                    <?php if (empty($payment_history)): ?>
                        <tr>
                            <td colspan="5" style="text-align: center; color: #9CA3AF; padding: 2rem;">Belum ada riwayat pembayaran.</td>
                        </tr>
                    <?php else: ?>
                        <?php foreach ($payment_history as $h): ?>
                            <tr>
                                <td><strong><?= format_period_id($h['period']) ?></strong></td>
                                <td><span style="font-weight: 700; color: #BE185D;"><?= format_rupiah($h['amount']) ?></span></td>
                                <td>
                                    <?php if ($h['status'] === 'lunas'): ?>
                                        <span class="unit-badge-status badge-lunas" style="position: static; font-size: 0.75rem;">Lunas</span>
                                    <?php elseif ($h['status'] === 'menunggu_verifikasi'): ?>
                                        <span class="unit-badge-status badge-menunggu" style="position: static; font-size: 0.75rem;">Menunggu</span>
                                    <?php else: ?>
                                        <span class="unit-badge-status badge-belum-bayar" style="position: static; font-size: 0.75rem;">Belum Bayar</span>
                                    <?php endif; ?>
                                </td>
                                <td><?= $h['payment_date'] ? format_date_id($h['payment_date']) : '-' ?></td>
                                <td><?= escape($h['proof_note'] ?? '-') ?></td>
                            </tr>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>
    </div>

<?php endif; ?>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
