<?php
/**
 * ===================================================================
 * Roomify - Kontrakan Herachan
 * File: unit.php
 * Detail Informasi Unit Kontrakan & Form Tanya Ketersediaan
 * ===================================================================
 */

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/functions.php';

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$unit = null;

if ($pdo && $id > 0) {
    $stmt = $pdo->prepare("SELECT * FROM units WHERE id = ?");
    $stmt->execute([$id]);
    $unit = $stmt->fetch();
}

if (!$unit) {
    set_flash('danger', 'Unit kontrakan tidak ditemukan.');
    header('Location: kontrakan.php');
    exit;
}

// Proses form pertanyaan langsung dari halaman detail unit
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['submit_inquiry'])) {
    verify_csrf();

    $name = trim($_POST['name'] ?? '');
    $phone = trim($_POST['phone'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $message = trim($_POST['message'] ?? '');

    if (empty($name) || empty($phone) || empty($message)) {
        set_flash('danger', 'Mohon lengkapi nama, nomor WhatsApp, dan pesan pertanyaan Anda.');
    } else {
        try {
            $stmtInq = $pdo->prepare("INSERT INTO inquiries (name, phone, email, unit_interest, message, status) VALUES (?, ?, ?, ?, ?, 'belum_dibalas')");
            $stmtInq->execute([$name, $phone, $email, $unit['name'], $message]);
            set_flash('success', 'Pertanyaan Anda berhasil dikirimkan ke Herachan. Pemilik akan segera menghubungi Anda.');
            header("Location: unit.php?id=" . $unit['id']);
            exit;
        } catch (PDOException $e) {
            set_flash('danger', 'Gagal mengirim pertanyaan. Silakan coba lagi atau hubungi via WhatsApp.');
        }
    }
}

$page_title = $unit['name'];
require_once __DIR__ . '/includes/header.php';
?>

<div style="margin-bottom: 1.5rem;">
    <a href="kontrakan.php" class="btn btn-outline btn-sm">&larr; Kembali ke Daftar Kontrakan</a>
</div>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 2.5rem; margin-bottom: 3rem;">
    <!-- KOLOM FOTO & BADGE -->
    <div>
        <div style="border-radius: var(--radius-lg); overflow: hidden; border: 1px solid var(--pink-200); box-shadow: var(--shadow-soft); background: #fff;">
            <img src="<?= escape($unit['image']) ?>" alt="<?= escape($unit['name']) ?>" style="width: 100%; height: 380px; object-fit: cover; display: block;" onerror="this.src='assets/images/rt015_tingkat.jpg'">
            
            <div style="padding: 1.25rem; background: var(--pink-50); display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--pink-200);">
                <span style="font-weight: 700; color: #4B5563; font-size: 0.9rem;">
                    📍 Kawasan <?= escape($unit['location']) ?> (<?= escape($unit['floor_type']) ?>)
                </span>
                <span class="unit-badge-status <?= $unit['status'] === 'tersedia' ? 'badge-tersedia' : 'badge-terisi' ?>" style="position: static;">
                    <?= $unit['status'] === 'tersedia' ? 'Tersedia' : 'Sedang Terisi' ?>
                </span>
            </div>
        </div>

        <?php if (is_owner()): ?>
            <div style="margin-top: 1rem; background: #fff; padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--butter-300);">
                <h4 style="font-size: 0.9rem; font-weight: 700; color: var(--butter-800); margin-bottom: 0.5rem;">⚙️ Menu Khusus Pemilik</h4>
                <a href="unit_edit.php?id=<?= $unit['id'] ?>" class="btn btn-yellow btn-sm btn-block">✏️ Edit Informasi Unit Ini</a>
            </div>
        <?php endif; ?>
    </div>

    <!-- KOLOM INFORMASI & FASILITAS -->
    <div>
        <span style="font-size: 0.8rem; font-weight: 700; color: #BE185D; background: var(--pink-100); padding: 3px 10px; border-radius: 9999px;">
            Unit ID: #<?= $unit['id'] ?>
        </span>
        <h1 style="font-size: 1.85rem; font-weight: 800; color: #1F2937; margin: 0.4rem 0 0.8rem;">
            <?= escape($unit['name']) ?>
        </h1>

        <div style="background: linear-gradient(135deg, #FFF1F5 0%, #FEFCE8 100%); border-radius: var(--radius-md); padding: 1.25rem; border: 1px solid var(--pink-200); margin-bottom: 1.5rem;">
            <div style="font-size: 0.85rem; color: #6B7280; font-weight: 600;">Biaya Sewa Bulanan</div>
            <div style="font-size: 1.8rem; font-weight: 800; color: #BE185D;">
                <?= format_rupiah($unit['price']) ?> <span style="font-size: 0.9rem; color: #4B5563; font-weight: 500;">/ bulan</span>
            </div>
            <div style="font-size: 0.82rem; color: #78350F; margin-top: 0.4rem; font-weight: 600;">
                📅 Jatuh tempo pembayaran: Setiap tanggal <strong><?= $unit['due_day'] ?></strong> tiap bulan
            </div>
        </div>

        <h3 style="font-size: 1.1rem; font-weight: 700; color: #374151; margin-bottom: 0.5rem;">Deskripsi Unit</h3>
        <p style="font-size: 0.92rem; color: #4B5563; margin-bottom: 1.5rem; line-height: 1.6;">
            <?= nl2br(escape($unit['description'])) ?>
        </p>

        <h3 style="font-size: 1.1rem; font-weight: 700; color: #374151; margin-bottom: 0.75rem;">Fasilitas & Kelengkapan</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.6rem; margin-bottom: 1.5rem;">
            <?php 
            $facList = explode(',', (string)$unit['facilities']);
            foreach ($facList as $item): 
                if (empty(trim($item))) continue;
            ?>
                <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.88rem; color: #374151; background: #fff; padding: 0.5rem 0.75rem; border-radius: var(--radius-sm); border: 1px solid var(--pink-100);">
                    <span style="color: #10B981; font-weight: bold;">✔</span>
                    <span><?= trim(escape($item)) ?></span>
                </div>
            <?php endforeach; ?>
            <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.88rem; color: #374151; background: #fff; padding: 0.5rem 0.75rem; border-radius: var(--radius-sm); border: 1px solid var(--pink-100);">
                <span style="color: #EAB308; font-weight: bold;">⚡</span>
                <span><?= escape($unit['electricity_type'] ?? 'Listrik Token 1300W') ?></span>
            </div>
            <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.88rem; color: #374151; background: #fff; padding: 0.5rem 0.75rem; border-radius: var(--radius-sm); border: 1px solid var(--pink-100);">
                <span style="color: #0284C7; font-weight: bold;">💧</span>
                <span><?= escape($unit['water_type'] ?? 'Air Jetpump Bersih & Jernih') ?></span>
            </div>
        </div>

        <?php if ($unit['status'] === 'terisi' && is_owner()): ?>
            <!-- KHUSUS PEMILIK: DATA PENYEWA AKTIF -->
            <div style="background: var(--butter-50); border: 1px solid var(--butter-300); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 1.5rem;">
                <h4 style="font-size: 0.9rem; font-weight: 700; color: var(--butter-800); margin-bottom: 0.4rem;">Penyewa Aktif Saat Ini:</h4>
                <p style="font-size: 0.88rem; color: #4B5563;">
                    👤 <strong>Nama:</strong> <?= escape($unit['tenant_name']) ?><br>
                    📞 <strong>WhatsApp:</strong> <?= escape($unit['tenant_phone']) ?>
                </p>
            </div>
        <?php endif; ?>

        <!-- TOMBOL AKSI CEPAT -->
        <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
            <a href="<?= create_wa_inquiry_url($unit['name']) ?>" target="_blank" class="btn btn-wa" style="flex: 1;">
                💬 Hubungi Pemilik via WhatsApp
            </a>
            <button onclick="document.getElementById('formInquiry').scrollIntoView({behavior: 'smooth'})" class="btn btn-yellow" style="flex: 1;">
                📝 Kirim Pesan / Survei
            </button>
        </div>
    </div>
</div>

<!-- FORM TANYA KETERSEDIAAN / SURVEI UNIT -->
<div id="formInquiry" class="form-card" style="max-width: 700px; margin-top: 2rem;">
    <h3 style="font-size: 1.3rem; font-weight: 800; color: #831843; margin-bottom: 0.4rem;">Tanya Ketersediaan / Jadwal Survei Unit</h3>
    <p style="font-size: 0.88rem; color: #6B7280; margin-bottom: 1.5rem;">
        Isi formulir di bawah ini untuk menanyakan unit <strong><?= escape($unit['name']) ?></strong> kepada Herachan.
    </p>

    <form method="POST" action="unit.php?id=<?= $unit['id'] ?>">
        <?= csrf_field() ?>
        <input type="hidden" name="submit_inquiry" value="1">

        <div class="form-group">
            <label class="form-label">Nama Lengkap Calon Penyewa *</label>
            <input type="text" name="name" class="form-control" required placeholder="Contoh: Dimas Setiawan">
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
                <label class="form-label">Nomor WhatsApp Aktif *</label>
                <input type="text" name="phone" class="form-control" required placeholder="Contoh: 081298765432">
            </div>
            <div class="form-group">
                <label class="form-label">Alamat Email (Opsional)</label>
                <input type="email" name="email" class="form-control" placeholder="nama@email.com">
            </div>
        </div>

        <div class="form-group">
            <label class="form-label">Pesan Pertanyaan / Usulan Waktu Survei *</label>
            <textarea name="message" class="form-control" rows="4" required placeholder="Contoh: Halo Herachan, apakah saya bisa survei unit ini besok hari Sabtu jam 2 siang?"></textarea>
        </div>

        <button type="submit" class="btn btn-primary btn-block">
            🚀 Kirim Pertanyaan ke Pemilik
        </button>
    </form>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
