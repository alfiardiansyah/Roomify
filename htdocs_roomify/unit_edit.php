<?php
/**
 * ===================================================================
 * Roomify - Kontrakan Herachan
 * File: unit_edit.php
 * Tambah & Edit Data Unit Kontrakan (Khusus Pemilik)
 * ===================================================================
 */

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/includes/functions.php';

// Wajib Pemilik
require_owner();

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$unit = null;
$is_edit = false;

if ($id > 0 && $pdo) {
    $stmt = $pdo->prepare("SELECT * FROM units WHERE id = ?");
    $stmt->execute([$id]);
    $unit = $stmt->fetch();
    if ($unit) {
        $is_edit = true;
    }
}

// PROSES SIMPAN FORM (INSERT ATAU UPDATE)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['save_unit'])) {
    verify_csrf();

    $name = trim($_POST['name'] ?? '');
    $location = $_POST['location'] ?? 'RT 015';
    $floor_type = trim($_POST['floor_type'] ?? '1 Lantai');
    $price = (int)($_POST['price'] ?? 1800000);
    $status = $_POST['status'] ?? 'tersedia';
    $tenant_name = ($status === 'terisi') ? trim($_POST['tenant_name'] ?? '') : null;
    $tenant_phone = ($status === 'terisi') ? trim($_POST['tenant_phone'] ?? '') : null;
    $due_day = (int)($_POST['due_day'] ?? 3);
    $facilities = trim($_POST['facilities'] ?? '');
    $image = trim($_POST['image'] ?? 'assets/images/rt015_tingkat.jpg');
    $description = trim($_POST['description'] ?? '');
    $electricity_type = trim($_POST['electricity_type'] ?? 'Token Listrik 1300W');
    $water_type = trim($_POST['water_type'] ?? 'Air Bersih Jetpump');

    if (empty($name) || $price <= 0) {
        set_flash('danger', 'Nama unit dan harga sewa wajib diisi dengan benar.');
    } else {
        try {
            if ($is_edit) {
                $stmtU = $pdo->prepare("UPDATE units SET name = ?, location = ?, floor_type = ?, price = ?, status = ?, tenant_name = ?, tenant_phone = ?, due_day = ?, facilities = ?, image = ?, description = ?, electricity_type = ?, water_type = ? WHERE id = ?");
                $stmtU->execute([$name, $location, $floor_type, $price, $status, $tenant_name, $tenant_phone, $due_day, $facilities, $image, $description, $electricity_type, $water_type, $id]);
                set_flash('success', "Unit $name berhasil diperbarui!");
            } else {
                $stmtI = $pdo->prepare("INSERT INTO units (name, location, floor_type, price, status, tenant_name, tenant_phone, due_day, facilities, image, description, electricity_type, water_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
                $stmtI->execute([$name, $location, $floor_type, $price, $status, $tenant_name, $tenant_phone, $due_day, $facilities, $image, $description, $electricity_type, $water_type]);
                set_flash('success', "Unit baru $name berhasil ditambahkan!");
            }
            header('Location: dashboard.php#unit-list');
            exit;
        } catch (PDOException $e) {
            set_flash('danger', 'Gagal menyimpan unit: ' . $e->getMessage());
        }
    }
}

$page_title = $is_edit ? 'Edit Unit ' . $unit['name'] : 'Tambah Unit Baru';
require_once __DIR__ . '/includes/header.php';
?>

<div style="margin-bottom: 1.5rem;">
    <a href="dashboard.php#unit-list" class="btn btn-outline btn-sm">&larr; Kembali ke Dashboard</a>
</div>

<div class="form-card" style="max-width: 800px; margin-bottom: 3rem;">
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; border-bottom: 1px solid var(--pink-100); padding-bottom: 1rem;">
        <div>
            <h2 style="font-size: 1.5rem; font-weight: 800; color: #831843;">
                <?= $is_edit ? 'Edit Data Unit: ' . escape($unit['name']) : 'Tambah Unit Kontrakan Baru' ?>
            </h2>
            <p style="font-size: 0.88rem; color: #6B7280;">Lengkapi data spesifikasi dan penghuni kontrakan</p>
        </div>
        <span class="facility-pill" style="font-size: 0.82rem;">
            <?= $is_edit ? 'Unit ID: #' . $unit['id'] : 'Unit Baru' ?>
        </span>
    </div>

    <form method="POST" action="unit_edit.php<?= $is_edit ? '?id=' . $unit['id'] : '' ?>">
        <?= csrf_field() ?>
        <input type="hidden" name="save_unit" value="1">

        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 1rem;">
            <div class="form-group">
                <label class="form-label">Nama Unit Kontrakan *</label>
                <input type="text" name="name" class="form-control" value="<?= escape($unit['name'] ?? '') ?>" required placeholder="Contoh: RT 015 — Lantai Atas No. 2">
            </div>

            <div class="form-group">
                <label class="form-label">Wilayah Kawasan *</label>
                <select name="location" class="form-control" required>
                    <option value="RT 015" <?= ($unit['location'] ?? '') === 'RT 015' ? 'selected' : '' ?>>RT 015 (Tingkat 2 Lantai)</option>
                    <option value="RT 001" <?= ($unit['location'] ?? '') === 'RT 001' ? 'selected' : '' ?>>RT 001 (Fasad Mandiri Asri)</option>
                    <option value="RT 011" <?= ($unit['location'] ?? '') === 'RT 011' ? 'selected' : '' ?>>RT 011 (Deret 3 Pintu)</option>
                </select>
            </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem;">
            <div class="form-group">
                <label class="form-label">Tipe Lantai *</label>
                <select name="floor_type" class="form-control">
                    <option value="Lantai Atas" <?= ($unit['floor_type'] ?? '') === 'Lantai Atas' ? 'selected' : '' ?>>Lantai Atas</option>
                    <option value="Lantai Bawah" <?= ($unit['floor_type'] ?? '') === 'Lantai Bawah' ? 'selected' : '' ?>>Lantai Bawah</option>
                    <option value="1 Lantai" <?= ($unit['floor_type'] ?? '') === '1 Lantai' ? 'selected' : '' ?>>1 Lantai (Mandiri/Deret)</option>
                </select>
            </div>

            <div class="form-group">
                <label class="form-label">Biaya Sewa (Rp / Bulan) *</label>
                <input type="number" name="price" class="form-control" value="<?= escape($unit['price'] ?? 2000000) ?>" required step="50000">
            </div>

            <div class="form-group">
                <label class="form-label">Jatuh Tempo (Tgl Tiap Bulan) *</label>
                <input type="number" name="due_day" class="form-control" value="<?= escape($unit['due_day'] ?? 3) ?>" required min="1" max="28">
            </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; background: var(--pink-50); padding: 1rem; border-radius: var(--radius-md); margin-bottom: 1.25rem; border: 1px solid var(--pink-200);">
            <div class="form-group" style="margin: 0;">
                <label class="form-label">Status Ketersediaan *</label>
                <select name="status" class="form-control" id="selectStatus">
                    <option value="tersedia" <?= ($unit['status'] ?? 'tersedia') === 'tersedia' ? 'selected' : '' ?>>🟢 Tersedia (Kosong)</option>
                    <option value="terisi" <?= ($unit['status'] ?? '') === 'terisi' ? 'selected' : '' ?>>🔴 Terisi (Ada Penghuni)</option>
                </select>
            </div>

            <div class="form-group" style="margin: 0;">
                <label class="form-label">Nama Penghuni (Jika Terisi)</label>
                <input type="text" name="tenant_name" class="form-control" value="<?= escape($unit['tenant_name'] ?? '') ?>" placeholder="Nama Penyewa">
            </div>

            <div class="form-group" style="margin: 0;">
                <label class="form-label">No. WA Penghuni</label>
                <input type="text" name="tenant_phone" class="form-control" value="<?= escape($unit['tenant_phone'] ?? '') ?>" placeholder="0813xxxxxxxx">
            </div>
        </div>

        <div class="form-group">
            <label class="form-label">Pilihan Foto Fasad Kontrakan *</label>
            <select name="image" class="form-control" id="selectImage">
                <optgroup label="RT 015 (Tingkat 2 Lantai - 6 Unit Sama)">
                    <option value="assets/images/rt015_tingkat.jpg" <?= ($unit['image'] ?? '') === 'assets/images/rt015_tingkat.jpg' ? 'selected' : '' ?>>
                        assets/images/rt015_tingkat.jpg (Kontrakan Tingkat 2 Lantai 3 Atas & 3 Bawah)
                    </option>
                </optgroup>
                <optgroup label="RT 011 (Deret 3 Pintu - 3 Unit Sama)">
                    <option value="assets/images/rt011_deret.jpg" <?= ($unit['image'] ?? '') === 'assets/images/rt011_deret.jpg' ? 'selected' : '' ?>>
                        assets/images/rt011_deret.jpg (Kontrakan 3 Deret Satu Atap Kanopi Biru)
                    </option>
                </optgroup>
                <optgroup label="RT 001 (Fasad Mandiri Asri Beda-beda)">
                    <option value="assets/images/rt001_unit1.jpg" <?= ($unit['image'] ?? '') === 'assets/images/rt001_unit1.jpg' ? 'selected' : '' ?>>
                        assets/images/rt001_unit1.jpg (Unit 1 - Teras Asri Kuning)
                    </option>
                    <option value="assets/images/rt001_unit2.jpg" <?= ($unit['image'] ?? '') === 'assets/images/rt001_unit2.jpg' ? 'selected' : '' ?>>
                        assets/images/rt001_unit2.jpg (Unit 2 - Patio Keramik Biru)
                    </option>
                    <option value="assets/images/rt001_unit3.jpg" <?= ($unit['image'] ?? '') === 'assets/images/rt001_unit3.jpg' ? 'selected' : '' ?>>
                        assets/images/rt001_unit3.jpg (Unit 3 - Genteng Klasik & Bougenville)
                    </option>
                    <option value="assets/images/rt001_unit4.jpg" <?= ($unit['image'] ?? '') === 'assets/images/rt001_unit4.jpg' ? 'selected' : '' ?>>
                        assets/images/rt001_unit4.jpg (Unit 4 - Rumah Cat Biru Pastel)
                    </option>
                    <option value="assets/images/rt001_unit5.jpg" <?= ($unit['image'] ?? '') === 'assets/images/rt001_unit5.jpg' ? 'selected' : '' ?>>
                        assets/images/rt001_unit5.jpg (Unit 5 - Depan Gang & Teras Cokelat)
                    </option>
                    <option value="assets/images/rt001_unit6.jpg" <?= ($unit['image'] ?? '') === 'assets/images/rt001_unit6.jpg' ? 'selected' : '' ?>>
                        assets/images/rt001_unit6.jpg (Unit 6 - Pagar Hijau Mint Privat)
                    </option>
                </optgroup>
            </select>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
                <label class="form-label">Tipe Listrik</label>
                <input type="text" name="electricity_type" class="form-control" value="<?= escape($unit['electricity_type'] ?? 'Token Listrik 1300W') ?>">
            </div>
            <div class="form-group">
                <label class="form-label">Tipe Air Bersih</label>
                <input type="text" name="water_type" class="form-control" value="<?= escape($unit['water_type'] ?? 'Air Jetpump Bersih & Jernih') ?>">
            </div>
        </div>

        <div class="form-group">
            <label class="form-label">Daftar Fasilitas (Pisahkan dengan koma)</label>
            <textarea name="facilities" class="form-control" rows="2" placeholder="Contoh: Kamar Tidur, Ruang Tamu, Kamar Mandi Dalam, Dapur, Parkir Motor, Tempat Jemur"><?= escape($unit['facilities'] ?? '') ?></textarea>
        </div>

        <div class="form-group">
            <label class="form-label">Deskripsi Lengkap Unit</label>
            <textarea name="description" class="form-control" rows="4" placeholder="Jelaskan kondisi unit, keunggulan ruangan, ventilasi, dll..."><?= escape($unit['description'] ?? '') ?></textarea>
        </div>

        <div style="display: flex; gap: 1rem; margin-top: 2rem;">
            <button type="submit" class="btn btn-primary" style="flex: 2; padding: 0.75rem;">
                💾 Simpan Data Unit
            </button>
            <a href="dashboard.php#unit-list" class="btn btn-outline" style="flex: 1; text-align: center;">
                Batal
            </a>
        </div>
    </form>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
