<?php
/**
 * ===================================================================
 * Roomify - Kontrakan Herachan
 * File: kontak.php
 * Halaman Kontak Pemilik & Form Tanya Ketersediaan Unit
 * ===================================================================
 */

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/functions.php';

// Ambil list unit untuk dropdown form
$units = [];
if ($pdo) {
    try {
        $stmtU = $pdo->query("SELECT id, name, location, status FROM units ORDER BY location ASC, name ASC");
        $units = $stmtU->fetchAll();
    } catch (PDOException $e) {
        $units = [];
    }
}

// PROSES SUBMIT PERTANYAAN CALON PENYEWA
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['submit_inquiry'])) {
    verify_csrf();

    $name = trim($_POST['name'] ?? '');
    $phone = trim($_POST['phone'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $unit_interest = trim($_POST['unit_interest'] ?? 'Semua Unit');
    $message = trim($_POST['message'] ?? '');

    if (empty($name) || empty($phone) || empty($message)) {
        set_flash('danger', 'Mohon isi nama lengkap, nomor WhatsApp, dan pesan pertanyaan Anda.');
    } else {
        try {
            $stmtI = $pdo->prepare("INSERT INTO inquiries (name, phone, email, unit_interest, message, status) VALUES (?, ?, ?, ?, ?, 'belum_dibalas')");
            $stmtI->execute([$name, $phone, $email, $unit_interest, $message]);
            set_flash('success', 'Pesan pertanyaan berhasil dikirim ke Herachan! Kami akan segera menghubungi nomor WhatsApp Anda.');
            header('Location: kontak.php');
            exit;
        } catch (PDOException $e) {
            set_flash('danger', 'Gagal mengirim pesan: ' . $e->getMessage());
        }
    }
}

$page_title = 'Kontak Pemilik';
require_once __DIR__ . '/includes/header.php';
?>

<div style="margin-bottom: 2rem;">
    <h1 style="font-size: 2rem; font-weight: 800; color: #1F2937; margin-bottom: 0.5rem;">Kontak Pemilik Kontrakan Herachan</h1>
    <p style="color: #6B7280; font-size: 0.95rem;">
        Hubungi langsung Herachan untuk jadwal survei lokasi, ketersediaan unit, atau tanya informasi sewa kontrakan.
    </p>
</div>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 2rem; margin-bottom: 3rem;">
    
    <!-- KARTU INFORMASI RESMI PEMILIK -->
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <div style="background: linear-gradient(135deg, #FFF1F5 0%, #FEF9C3 100%); border-radius: var(--radius-lg); padding: 2rem; border: 1px solid var(--pink-200); box-shadow: var(--shadow-soft);">
            <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.25rem;">
                <div style="width: 60px; height: 60px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; box-shadow: 0 4px 10px rgba(0,0,0,0.06);">
                    👩‍💼
                </div>
                <div>
                    <h3 style="font-size: 1.25rem; font-weight: 800; color: #831843;"><?= escape(OWNER_NAME) ?></h3>
                    <p style="font-size: 0.85rem; color: #854D0E; font-weight: 700;">Pengelola Kontrakan Herachan</p>
                </div>
            </div>

            <p style="font-size: 0.9rem; color: #4B5563; margin-bottom: 1.25rem; line-height: 1.6;">
                Selamat datang! Saya mengelola 15 unit kontrakan yang tersebar di RT 015, RT 001, dan RT 011. Silakan hubungi saya untuk konsultasi unit yang cocok atau membuat janji survei langsung di lokasi.
            </p>

            <div style="display: flex; flex-direction: column; gap: 0.75rem; font-size: 0.9rem;">
                <div style="display: flex; align-items: center; gap: 0.75rem; background: #fff; padding: 0.75rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--pink-100);">
                    <span style="font-size: 1.2rem;">💬</span>
                    <div>
                        <div style="font-size: 0.75rem; color: #6B7280; font-weight: 600;">WhatsApp Resmi:</div>
                        <a href="<?= create_wa_inquiry_url() ?>" target="_blank" style="color: #059669; font-weight: 700; text-decoration: none;">
                            <?= escape(OWNER_PHONE_DISPLAY) ?>
                        </a>
                    </div>
                </div>

                <div style="display: flex; align-items: center; gap: 0.75rem; background: #fff; padding: 0.75rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--pink-100);">
                    <span style="font-size: 1.2rem;">📧</span>
                    <div>
                        <div style="font-size: 0.75rem; color: #6B7280; font-weight: 600;">Email:</div>
                        <span style="color: #1F2937; font-weight: 600;"><?= escape(OWNER_EMAIL) ?></span>
                    </div>
                </div>

                <div style="display: flex; align-items: center; justify-content: space-between; background: #fff; padding: 0.75rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--butter-200);">
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <span style="font-size: 1.2rem;">🏦</span>
                        <div>
                            <div style="font-size: 0.75rem; color: #854D0E; font-weight: 600;"><?= escape(BANK_NAME) ?>:</div>
                            <span style="font-weight: 800; color: #1F2937;"><?= escape(BANK_ACCOUNT_DISPLAY) ?></span>
                            <div style="font-size: 0.72rem; color: #6B7280;">a.n <?= escape(BANK_ACCOUNT_HOLDER) ?></div>
                        </div>
                    </div>
                    <button type="button" onclick="salinRekening('<?= escape(BANK_ACCOUNT_NO) ?>')" class="btn btn-yellow btn-sm">
                        📋 Salin
                    </button>
                </div>
            </div>

            <div style="margin-top: 1.5rem;">
                <a href="<?= create_wa_inquiry_url() ?>" target="_blank" class="btn btn-wa btn-block">
                    💬 Chat WhatsApp Langsung ke Herachan
                </a>
            </div>
        </div>

        <!-- INFO AKUN PENYEWA -->
        <div style="background: #FFFBEB; border: 1px solid #FDE68A; border-radius: var(--radius-lg); padding: 1.5rem;">
            <h4 style="font-size: 0.95rem; font-weight: 800; color: #92400E; margin-bottom: 0.4rem;">
                ℹ️ Informasi Pendaftaran Akun Penyewa:
            </h4>
            <p style="font-size: 0.88rem; color: #78350F; line-height: 1.5;">
                Untuk menjaga keamanan dan privasi data penghuni, pendaftaran akun penyewa di Roomify <strong>hanya dapat dibuatkan langsung oleh Pemilik (Herachan)</strong> saat calon penyewa resmi menyewa salah satu unit. Tamu tidak perlu mendaftar mandiri.
            </p>
        </div>
    </div>

    <!-- FORMULIR TANYA KETERSEDIAAN UNIT -->
    <div class="form-card" style="margin: 0; max-width: none;">
        <h3 style="font-size: 1.35rem; font-weight: 800; color: #831843; margin-bottom: 0.4rem;">
            📝 Formulir Tanya Ketersediaan Unit
        </h3>
        <p style="font-size: 0.88rem; color: #6B7280; margin-bottom: 1.5rem;">
            Tinggalkan pesan di bawah ini jika ingin menanyakan ketersediaan kamar, request foto tambahan, atau survei lokasi.
        </p>

        <form method="POST" action="kontak.php">
            <?= csrf_field() ?>
            <input type="hidden" name="submit_inquiry" value="1">

            <div class="form-group">
                <label class="form-label">Nama Lengkap Anda *</label>
                <input type="text" name="name" class="form-control" required placeholder="Contoh: Rian Anggara">
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div class="form-group">
                    <label class="form-label">Nomor WhatsApp *</label>
                    <input type="text" name="phone" class="form-control" required placeholder="Contoh: 081234567890">
                </div>
                <div class="form-group">
                    <label class="form-label">Email (Opsional)</label>
                    <input type="email" name="email" class="form-control" placeholder="nama@email.com">
                </div>
            </div>

            <div class="form-group">
                <label class="form-label">Unit atau Kawasan yang Diminati *</label>
                <select name="unit_interest" class="form-control" required>
                    <option value="Semua Wilayah / Bebas">-- Pilih Unit atau Kawasan --</option>
                    <optgroup label="Pilihan Kawasan">
                        <option value="Kawasan RT 015 (Tingkat 2 Lantai)">Kawasan RT 015 (Tingkat 2 Lantai)</option>
                        <option value="Kawasan RT 001 (Fasad Mandiri Asri)">Kawasan RT 001 (Fasad Mandiri Asri)</option>
                        <option value="Kawasan RT 011 (Deret 3 Pintu)">Kawasan RT 011 (Deret 3 Pintu)</option>
                    </optgroup>
                    <optgroup label="15 Unit Spesifik">
                        <?php foreach ($units as $u): ?>
                            <option value="<?= escape($u['name']) ?>">
                                <?= escape($u['name']) ?> (<?= $u['status'] === 'tersedia' ? 'Tersedia' : 'Terisi' ?>)
                            </option>
                        <?php endforeach; ?>
                    </optgroup>
                </select>
            </div>

            <div class="form-group">
                <label class="form-label">Pesan Pertanyaan / Permintaan Survei *</label>
                <textarea name="message" class="form-control" rows="4" required placeholder="Contoh: Halo Herachan, apakah unit RT 015 Lantai Atas masih ada yang kosong? Rencana mau survei akhir pekan ini."></textarea>
            </div>

            <button type="submit" class="btn btn-primary btn-block">
                🚀 Kirim Pesan ke Pemilik
            </button>
        </form>
    </div>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
