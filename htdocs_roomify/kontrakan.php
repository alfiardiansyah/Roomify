<?php
/**
 * ===================================================================
 * Roomify - Kontrakan Herachan
 * File: kontrakan.php
 * Daftar 15 Unit Kontrakan dengan Filter (Semua, Tersedia, Terisi, RT 015, RT 001, RT 011)
 * ===================================================================
 */

$page_title = 'Daftar Kontrakan';
require_once __DIR__ . '/includes/header.php';

// Ambil parameter filter & pencarian
$filter = $_GET['filter'] ?? 'semua';
$search = trim($_GET['search'] ?? '');

$sql = "SELECT * FROM units WHERE 1=1";
$params = [];

if ($filter === 'tersedia') {
    $sql .= " AND status = 'tersedia'";
} elseif ($filter === 'terisi') {
    $sql .= " AND status = 'terisi'";
} elseif ($filter === 'RT 015') {
    $sql .= " AND location = 'RT 015'";
} elseif ($filter === 'RT 001') {
    $sql .= " AND location = 'RT 001'";
} elseif ($filter === 'RT 011') {
    $sql .= " AND location = 'RT 011'";
}

if (!empty($search)) {
    $sql .= " AND (name LIKE ? OR facilities LIKE ? OR description LIKE ?)";
    $term = "%{$search}%";
    $params[] = $term;
    $params[] = $term;
    $params[] = $term;
}

$sql .= " ORDER BY location ASC, id ASC";

$units = [];
if ($pdo) {
    try {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $units = $stmt->fetchAll();
    } catch (PDOException $e) {
        $units = [];
    }
}
?>

<div style="margin-bottom: 2rem;">
    <h1 style="font-size: 2rem; font-weight: 800; color: #1F2937; margin-bottom: 0.5rem;">Daftar Unit Kontrakan Herachan</h1>
    <p style="color: #6B7280; font-size: 0.95rem;">
        Pilih dari 15 unit kontrakan yang tersebar di RT 015, RT 001, dan RT 011. Dikelola langsung oleh Herachan.
    </p>
</div>

<!-- FORM PENCARIAN & FILTER -->
<div style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 2rem;">
    <!-- SEARCH INPUT -->
    <form method="GET" action="kontrakan.php" style="display: flex; gap: 0.5rem; max-width: 500px;">
        <input type="hidden" name="filter" value="<?= escape($filter) ?>">
        <input type="text" name="search" class="form-control" placeholder="Cari nama unit, lantai, fasilitas..." value="<?= escape($search) ?>">
        <button type="submit" class="btn btn-primary" style="white-space: nowrap;">Cari</button>
        <?php if (!empty($search)): ?>
            <a href="kontrakan.php?filter=<?= urlencode($filter) ?>" class="btn btn-outline" style="white-space: nowrap;">Reset</a>
        <?php endif; ?>
    </form>

    <!-- TAB FILTER -->
    <div class="filter-bar">
        <a href="kontrakan.php?filter=semua<?= !empty($search) ? '&search=' . urlencode($search) : '' ?>" 
           class="filter-btn <?= ($filter === 'semua') ? 'active' : '' ?>">Semua (15 Unit)</a>
        
        <a href="kontrakan.php?filter=tersedia<?= !empty($search) ? '&search=' . urlencode($search) : '' ?>" 
           class="filter-btn <?= ($filter === 'tersedia') ? 'active' : '' ?>">🟢 Tersedia</a>
        
        <a href="kontrakan.php?filter=terisi<?= !empty($search) ? '&search=' . urlencode($search) : '' ?>" 
           class="filter-btn <?= ($filter === 'terisi') ? 'active' : '' ?>">🔴 Terisi</a>
        
        <a href="kontrakan.php?filter=RT 015<?= !empty($search) ? '&search=' . urlencode($search) : '' ?>" 
           class="filter-btn <?= ($filter === 'RT 015') ? 'active' : '' ?>">🏢 RT 015 (6 Unit)</a>
        
        <a href="kontrakan.php?filter=RT 001<?= !empty($search) ? '&search=' . urlencode($search) : '' ?>" 
           class="filter-btn <?= ($filter === 'RT 001') ? 'active' : '' ?>">🏡 RT 001 (6 Unit)</a>
        
        <a href="kontrakan.php?filter=RT 011<?= !empty($search) ? '&search=' . urlencode($search) : '' ?>" 
           class="filter-btn <?= ($filter === 'RT 011') ? 'active' : '' ?>">🏘️ RT 011 (3 Unit)</a>
    </div>
</div>

<!-- HASIL UNIT GRID -->
<?php if (empty($units)): ?>
    <div style="background: #fff; border-radius: var(--radius-md); padding: 3rem; text-align: center; border: 1px solid var(--pink-200);">
        <p style="font-size: 1.2rem; font-weight: 700; color: #374151;">Tidak ada unit yang sesuai dengan kriteria filter.</p>
        <p style="color: #6B7280; margin-top: 0.5rem;">Coba ganti kata kunci pencarian atau pilih kategori filter lainnya.</p>
        <a href="kontrakan.php" class="btn btn-primary" style="margin-top: 1rem;">Tampilkan Semua Unit</a>
    </div>
<?php else: ?>
    <div class="unit-grid">
        <?php foreach ($units as $unit): ?>
            <div class="unit-card">
                <div class="unit-img-wrapper">
                    <img src="<?= escape($unit['image']) ?>" alt="<?= escape($unit['name']) ?>" class="unit-img" onerror="this.src='assets/images/rt015_tingkat.jpg'">
                    <span class="unit-badge-location">📍 <?= escape($unit['location']) ?> (<?= escape($unit['floor_type']) ?>)</span>
                    <span class="unit-badge-status <?= $unit['status'] === 'tersedia' ? 'badge-tersedia' : 'badge-terisi' ?>">
                        <?= $unit['status'] === 'tersedia' ? 'Tersedia' : 'Terisi' ?>
                    </span>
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
                        <?php if (count($facs) > 3): ?>
                            <span class="facility-pill" style="background:#E5E7EB; color:#4B5563;">+<?= count($facs) - 3 ?> lainnya</span>
                        <?php endif; ?>
                    </div>

                    <p style="font-size: 0.85rem; color: #6B7280; margin-bottom: 1rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                        <?= escape($unit['description']) ?>
                    </p>

                    <div class="unit-card-footer">
                        <a href="unit.php?id=<?= $unit['id'] ?>" class="btn btn-outline btn-sm" style="flex: 1;">Detail Unit</a>
                        <?php if ($unit['status'] === 'tersedia'): ?>
                            <a href="<?= create_wa_inquiry_url($unit['name']) ?>" target="_blank" class="btn btn-wa btn-sm" style="flex: 1;">Tanya Unit (WA)</a>
                        <?php else: ?>
                            <a href="<?= create_wa_inquiry_url($unit['name']) ?>" target="_blank" class="btn btn-yellow btn-sm" style="flex: 1;">Daftar Tunggu</a>
                        <?php endif; ?>
                    </div>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
<?php endif; ?>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
