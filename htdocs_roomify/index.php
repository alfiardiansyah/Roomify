<?php
/**
 * ===================================================================
 * Roomify - Kontrakan Herachan
 * File: index.php
 * Halaman Beranda (Statistik Unit, Unit Tersedia, Pengingat Khusus)
 * ===================================================================
 */

$page_title = 'Beranda';
require_once __DIR__ . '/includes/header.php';

// Ambil data statistik dari database
$total_units = 15;
$terisi_count = 11;
$tersedia_count = 4;
$available_units = [];
$tenant_due_info = null;

if ($pdo) {
    try {
        $stmtTotal = $pdo->query("SELECT COUNT(*) FROM units");
        $total_units = (int)$stmtTotal->fetchColumn();

        $stmtTerisi = $pdo->query("SELECT COUNT(*) FROM units WHERE status = 'terisi'");
        $terisi_count = (int)$stmtTerisi->fetchColumn();

        $tersedia_count = $total_units - $terisi_count;

        // Ambil unit yang berstatus tersedia
        $stmtAvail = $pdo->query("SELECT * FROM units WHERE status = 'tersedia' ORDER BY id ASC LIMIT 6");
        $available_units = $stmtAvail->fetchAll();

        // PENGINGAT TAGIHAN: HANYA untuk Penyewa yang bersangkutan atau Pemilik
        if (is_tenant() && !empty($logged_user['unit_id'])) {
            $current_period = date('Y-m');
            $stmtPay = $pdo->prepare("SELECT p.*, u.name as unit_name, u.due_day FROM payments p 
                                      JOIN units u ON p.unit_id = u.id 
                                      WHERE p.unit_id = ? AND p.period = ?");
            $stmtPay->execute([$logged_user['unit_id'], $current_period]);
            $tenant_due_info = $stmtPay->fetch();
        }
    } catch (PDOException $e) {
        // Fallback jika query bermasalah
    }
}
?>

<!-- BANNER PENGINGAT TAGIHAN OTOMATIS (HANYA DILIHAT PENYEWA BERSANGKUTAN / PEMILIK) -->
<?php if (is_tenant() && $tenant_due_info && $tenant_due_info['status'] !== 'lunas'): ?>
    <?php $due_calc = check_due_date_status($tenant_due_info['due_day'] ?? 3); ?>
    <?php if ($due_calc['is_due_soon'] || $due_calc['is_overdue']): ?>
        <div class="due-reminder-banner">
            <div class="due-reminder-content">
                <h4>
                    <span>🔔</span> Pengingat Tagihan Sewa Kontrakan
                    <span class="badge-belum-bayar" style="font-size: 0.72rem; padding: 2px 8px; border-radius: 9999px;">
                        <?= $due_calc['is_overdue'] ? 'Jatuh Tempo Hari Ini/Lewat' : 'H-' . $due_calc['days_left'] . ' Hari Jatuh Tempo' ?>
                    </span>
                </h4>
                <p>
                    Halo <strong><?= escape($logged_user['name']) ?></strong>, tagihan sewa unit <strong><?= escape($tenant_due_info['unit_name']) ?></strong> periode <strong><?= format_period_id($tenant_due_info['period']) ?></strong> sebesar <strong><?= format_rupiah($tenant_due_info['amount']) ?></strong> jatuh tempo setiap tanggal <strong><?= $due_calc['due_day'] ?></strong> tiap bulan.
                </p>
            </div>
            <div>
                <a href="pembayaran.php" class="btn btn-yellow btn-sm">💳 Bayar / Konfirmasi</a>
            </div>
        </div>
    <?php endif; ?>
<?php endif; ?>

<!-- HERO SECTION BERANDA -->
<section class="hero-banner">
    <div style="max-width: 750px;">
        <span style="display: inline-block; font-size: 0.82rem; font-weight: 700; color: #BE185D; background: #FFE4E9; padding: 4px 12px; border-radius: 9999px; margin-bottom: 0.75rem;">
            ✨ Selamat Datang di Roomify
        </span>
        <h1 class="hero-title">Hunian Kontrakan Nyaman & Asri Bersama Herachan</h1>
        <p class="hero-subtitle">
            Mengelola 15 unit kontrakan strategis di 3 kawasan: RT 015 (tingkat 2 lantai), RT 001 (fasad mandiri asri), dan RT 011 (deret 3 pintu). Dikelola secara profesional, transparan, dan penuh kekeluargaan oleh Herachan.
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
            <a href="kontrakan.php" class="btn btn-primary">🏠 Lihat Semua 15 Unit</a>
            <?php if (!is_owner()): ?>
                <a href="kontak.php" class="btn btn-yellow">💬 Hubungi Pemilik (WA)</a>
            <?php endif; ?>
            <?php if (!is_logged_in()): ?>
                <a href="login.php" class="btn btn-outline">🔑 Masuk Akun</a>
            <?php endif; ?>
        </div>
    </div>
</section>

<!-- STATISTIK KONTRAKAN HERACHAN -->
<div class="stats-grid">
    <div class="stat-card">
        <div class="stat-icon pink">🏢</div>
        <div>
            <div class="stat-value"><?= $total_units ?></div>
            <div class="stat-label">Total Unit</div>
        </div>
    </div>
    <div class="stat-card">
        <div class="stat-icon green">🔑</div>
        <div>
            <div class="stat-value"><?= $terisi_count ?></div>
            <div class="stat-label">Unit Terisi</div>
        </div>
    </div>
    <div class="stat-card">
        <div class="stat-icon yellow">✨</div>
        <div>
            <div class="stat-value"><?= $tersedia_count ?></div>
            <div class="stat-label">Unit Tersedia</div>
        </div>
    </div>
    <div class="stat-card">
        <div class="stat-icon blue">📍</div>
        <div>
            <div class="stat-value">3</div>
            <div class="stat-label">Wilayah (RT 015, 001, 011)</div>
        </div>
    </div>
</div>

<!-- SECTION UNIT TERSEDIA / SIAP HUNI -->
<section style="margin-top: 1rem;">
    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 1.5rem;">
        <div>
            <h2 style="font-size: 1.5rem; font-weight: 800; color: #1F2937;">Pilihan Unit Tersedia</h2>
            <p style="font-size: 0.9rem; color: #6B7280;">Unit kosong siap langsung ditempati bulan ini. Segera survei sebelum keduluan!</p>
        </div>
        <a href="kontrakan.php?filter=tersedia" class="btn btn-outline btn-sm">Lihat Selengkapnya &rarr;</a>
    </div>

    <?php if (empty($available_units)): ?>
        <div style="background: #fff; border: 1px dashed var(--pink-300); border-radius: var(--radius-md); padding: 2.5rem; text-align: center;">
            <p style="font-size: 1.1rem; font-weight: 600; color: #4B5563;">Saat ini semua 15 unit sedang terisi penuh!</p>
            <p style="color: #6B7280; font-size: 0.9rem; margin-top: 0.5rem;">Anda dapat menghubungi Herachan untuk masuk daftar tunggu (waiting list).</p>
            <?php if (!is_owner()): ?>
                <a href="kontak.php" class="btn btn-yellow" style="margin-top: 1rem;">Hubungi Pemilik</a>
            <?php endif; ?>
        </div>
    <?php else: ?>
        <div class="unit-grid">
            <?php foreach ($available_units as $unit): ?>
                <div class="unit-card">
                    <div class="unit-img-wrapper">
                        <img src="<?= escape($unit['image']) ?>" alt="<?= escape($unit['name']) ?>" class="unit-img" onerror="this.src='assets/images/rt015_tingkat.jpg'">
                        <span class="unit-badge-location">📍 <?= escape($unit['location']) ?> (<?= escape($unit['floor_type']) ?>)</span>
                        <span class="unit-badge-status badge-tersedia">Tersedia</span>
                    </div>
                    <div class="unit-card-body">
                        <h3 class="unit-card-title"><?= escape($unit['name']) ?></h3>
                        <div class="unit-price">
                            <?= format_rupiah($unit['price']) ?> <span>/ bulan</span>
                        </div>
                        <div class="unit-facilities-pills">
                            <?php 
                            $facs = explode(',', (string)$unit['facilities']);
                            foreach (array_slice($facs, 0, 3) as $f): 
                            ?>
                                <span class="facility-pill"><?= trim(escape($f)) ?></span>
                            <?php endforeach; ?>
                        </div>
                        <p style="font-size: 0.85rem; color: #6B7280; margin-bottom: 1rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                            <?= escape($unit['description']) ?>
                        </p>
                        <div class="unit-card-footer">
                            <a href="unit.php?id=<?= $unit['id'] ?>" class="btn btn-outline btn-sm" style="flex: 1;">Detail Unit</a>
                            <a href="<?= create_wa_inquiry_url($unit['name']) ?>" target="_blank" class="btn btn-wa btn-sm" style="flex: 1;">Tanya via WA</a>
                        </div>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</section>

<!-- INFORMASI 3 LOKASI KONTRAKAN -->
<section style="background: #fff; border-radius: var(--radius-lg); border: 1px solid var(--pink-100); padding: 2rem; box-shadow: var(--shadow-soft); margin-top: 2rem;">
    <h2 style="font-size: 1.35rem; font-weight: 800; color: #831843; margin-bottom: 1rem;">Karakteristik 3 Kawasan Kontrakan Herachan</h2>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem;">
        <div style="background: var(--pink-50); border: 1px solid var(--pink-200); border-radius: var(--radius-md); padding: 1.25rem;">
            <h4 style="font-weight: 700; color: var(--pink-800); margin-bottom: 0.5rem;">🏢 RT 015 (6 Unit)</h4>
            <p style="font-size: 0.88rem; color: #4B5563;">
                Bangunan tingkat modern 2 lantai. Terdiri dari 3 unit Lantai Atas (No. 1, 2, 3) dengan balkon pribadi dan sirkulasi angin sejuk, serta 3 unit Lantai Bawah (No. 1, 2, 3) dengan akses langsung tanpa tangga.
            </p>
        </div>
        <div style="background: var(--butter-50); border: 1px solid var(--butter-200); border-radius: var(--radius-md); padding: 1.25rem;">
            <h4 style="font-weight: 700; color: var(--butter-800); margin-bottom: 0.5rem;">🏡 RT 001 (6 Unit)</h4>
            <p style="font-size: 0.88rem; color: #4B5563;">
                Bangunan 1 lantai mandiri dengan arsitektur fasad khas masing-masing unit (Teras asri, patio tanaman, genteng klasik, cat biru pastel, dan pagar pribadi). Suasana kampung yang rukun dan tenang.
            </p>
        </div>
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: var(--radius-md); padding: 1.25rem;">
            <h4 style="font-weight: 700; color: #166534; margin-bottom: 0.5rem;">🏘️ RT 011 (3 Unit)</h4>
            <p style="font-size: 0.88rem; color: #4B5563;">
                3 unit kontrakan berderet rapi satu atap dengan kanopi biru dan pintu kayu solid. Dekat dengan jalan lingkungan, akses motor leluasa, dan harga sewa bersahabat.
            </p>
        </div>
    </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
