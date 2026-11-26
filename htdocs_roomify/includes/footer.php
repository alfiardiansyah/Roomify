<?php
/**
 * ===================================================================
 * Roomify - Kontrakan Herachan
 * File: includes/footer.php
 * Template Bagian Bawah & Script Pembantu (Salin Rekening, Mobile Menu)
 * ===================================================================
 */
?>
</main> <!-- Tutup area konten -->

<footer class="footer">
    <div class="footer-container">
        <div>
            <div class="brand" style="margin-bottom: 0.75rem;">
                <span class="logo-icon">🏡</span>
                <span>Roomify</span>
            </div>
            <p style="font-size: 0.88rem; color: #6B7280; margin-bottom: 1rem;">
                Sistem Informasi & Manajemen 15 Unit Kontrakan Herachan di 3 Lokasi Strategis (RT 015, RT 001, RT 011). Hunian nyaman, aman, dan asri.
            </p>
        </div>

        <div>
            <h4 style="font-size: 0.95rem; font-weight: 700; color: #374151; margin-bottom: 0.75rem;">Lokasi Kontrakan</h4>
            <ul style="list-style: none; font-size: 0.85rem; color: #6B7280; display: flex; flex-direction: column; gap: 0.4rem;">
                <li>📍 <strong>RT 015:</strong> 6 Unit (Tingkat 2 Lantai: Atas 1-3 & Bawah 1-3)</li>
                <li>📍 <strong>RT 001:</strong> 6 Unit (Fasad Mandiri Asri No. 1 - 6)</li>
                <li>📍 <strong>RT 011:</strong> 3 Unit (Deret Pintu 1 - 3)</li>
            </ul>
        </div>

        <div>
            <h4 style="font-size: 0.95rem; font-weight: 700; color: #374151; margin-bottom: 0.75rem;">Kontak & Rekening Resmi</h4>
            <p style="font-size: 0.85rem; color: #6B7280; margin-bottom: 0.35rem;">
                👤 <strong>Pemilik:</strong> <?= escape(OWNER_NAME) ?>
            </p>
            <p style="font-size: 0.85rem; color: #6B7280; margin-bottom: 0.35rem;">
                💬 <strong>WhatsApp:</strong> <a href="<?= create_wa_inquiry_url() ?>" target="_blank" style="color: #059669; font-weight: 600; text-decoration: none;"><?= escape(OWNER_PHONE_DISPLAY) ?></a>
            </p>
            <p style="font-size: 0.85rem; color: #6B7280;">
                🏦 <strong><?= escape(BANK_NAME) ?>:</strong> <?= escape(BANK_ACCOUNT_DISPLAY) ?><br>
                a.n <?= escape(BANK_ACCOUNT_HOLDER) ?>
            </p>
        </div>
    </div>

    <div class="footer-bottom">
        <p>&copy; <?= date('Y') ?> Roomify — Kontrakan Herachan. Dibuat dengan PHP Native & MySQL PDO.</p>
    </div>
</footer>
  </div><!-- Tutup app-main -->
</div><!-- Tutup app-layout -->

<!-- SCRIPT PEMBANTU (SALIN REKENING & TOGGLE MENU) -->
<script>
    // Toggle Sidebar Mobile
    const btnToggle = document.getElementById('btnToggleMenu');
    const sidebar = document.querySelector('.app-sidebar');
    if (btnToggle && sidebar) {
        btnToggle.addEventListener('click', function() {
            document.body.classList.toggle('sidebar-open');
        });
    }

    // Fungsi Salin Nomor Rekening dengan Feedback
    function salinRekening(nomorRek) {
        navigator.clipboard.writeText(nomorRek).then(function() {
            alert('✅ Nomor rekening ' + nomorRek + ' berhasil disalin ke clipboard!');
        }).catch(function() {
            // Fallback manual jika clipboard API diblokir
            const tempInput = document.createElement('input');
            tempInput.value = nomorRek;
            document.body.appendChild(tempInput);
            tempInput.select();
            document.execCommand('copy');
            document.body.removeChild(tempInput);
            alert('✅ Nomor rekening ' + nomorRek + ' berhasil disalin!');
        });
    }
</script>

</body>
</html>
