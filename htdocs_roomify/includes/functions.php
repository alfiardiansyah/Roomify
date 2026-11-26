<?php
/**
 * ===================================================================
 * Roomify - Kontrakan Herachan
 * File: includes/functions.php
 * Kumpulan Fungsi Helper, Keamanan, CSRF, Flash Message & Format
 * ===================================================================
 */

require_once __DIR__ . '/../config.php';

/**
 * Mencegah serangan XSS dengan htmlspecialchars
 */
function escape($data) {
    if ($data === null) return '';
    return htmlspecialchars((string)$data, ENT_QUOTES, 'UTF-8');
}

/**
 * Menghasilkan token CSRF unik per session
 */
function csrf_token() {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

/**
 * Validasi token CSRF pada request POST
 */
function verify_csrf() {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $token = $_POST['csrf_token'] ?? '';
        if (empty($token) || !hash_equals($_SESSION['csrf_token'] ?? '', $token)) {
            die('Validasi keamanan (CSRF Token) gagal atau sesi Anda telah berakhir. Silakan muat ulang halaman.');
        }
    }
}

/**
 * Input field hidden CSRF untuk ditaruh di dalam form HTML
 */
function csrf_field() {
    $token = csrf_token();
    return '<input type="hidden" name="csrf_token" value="' . escape($token) . '">';
}

/**
 * Menetapkan Flash Message (Pola Post-Redirect-Get)
 */
function set_flash($type, $message) {
    $_SESSION['flash'] = [
        'type' => $type, // 'success', 'danger', 'warning', 'info'
        'message' => $message
    ];
}

/**
 * Mengambil dan menghapus Flash Message
 */
function get_flash() {
    if (isset($_SESSION['flash'])) {
        $flash = $_SESSION['flash'];
        unset($_SESSION['flash']);
        return $flash;
    }
    return null;
}

/**
 * Cek status login
 */
function is_logged_in() {
    return isset($_SESSION['user_id']);
}

/**
 * Cek apakah user adalah Pemilik (Herachan)
 */
function is_owner() {
    return is_logged_in() && ($_SESSION['user_role'] ?? '') === 'owner';
}

/**
 * Cek apakah user adalah Penyewa
 */
function is_tenant() {
    return is_logged_in() && ($_SESSION['user_role'] ?? '') === 'tenant';
}

/**
 * Data user yang sedang login
 */
function current_user() {
    if (!is_logged_in()) return null;
    return [
        'id'       => $_SESSION['user_id'],
        'name'     => $_SESSION['user_name'],
        'email'    => $_SESSION['user_email'],
        'role'     => $_SESSION['user_role'],
        'phone'    => $_SESSION['user_phone'] ?? '',
        'unit_id'  => $_SESSION['user_unit_id'] ?? null,
    ];
}

/**
 * Middleware: Wajib login
 */
function require_login() {
    if (!is_logged_in()) {
        set_flash('warning', 'Silakan masuk terlebih dahulu untuk mengakses halaman tersebut.');
        header('Location: login.php');
        exit;
    }
}

/**
 * Middleware: Wajib Pemilik (Herachan)
 */
function require_owner() {
    require_login();
    if (!is_owner()) {
        set_flash('danger', 'Akses ditolak. Halaman tersebut hanya khusus untuk Pemilik (Herachan).');
        header('Location: index.php');
        exit;
    }
}

/**
 * Middleware: Wajib Penyewa
 */
function require_tenant() {
    require_login();
    if (!is_tenant()) {
        set_flash('danger', 'Akses hanya khusus untuk akun penyewa kontrakan.');
        header('Location: index.php');
        exit;
    }
}

/**
 * Format mata uang Rupiah
 */
function format_rupiah($angka) {
    return 'Rp ' . number_format((float)$angka, 0, ',', '.');
}

/**
 * Format Tanggal Indonesia
 */
function format_date_id($datetime) {
    if (!$datetime) return '-';
    $time = strtotime($datetime);
    $bulanIndo = [
        1 => 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    $tgl = date('j', $time);
    $bln = $bulanIndo[(int)date('n', $time)];
    $thn = date('Y', $time);
    return "$tgl $bln $thn";
}

/**
 * Mengambil nama bulan dan tahun periode aktif (contoh: '2026-10' -> 'Oktober 2026')
 */
function format_period_id($period) {
    if (!$period) return '-';
    $parts = explode('-', $period);
    if (count($parts) !== 2) return $period;
    $bulanIndo = [
        1 => 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    $blnNum = (int)$parts[1];
    $thn = $parts[0];
    return ($bulanIndo[$blnNum] ?? $parts[1]) . ' ' . $thn;
}

/**
 * Menghitung apakah sudah mendekati tanggal jatuh tempo (H-7 sampai lewat tanggal jatuh tempo)
 * Kontrakan dibayar setiap 1 bulan sekali, jatuh tempo tanggal 3 tiap bulan
 */
function check_due_date_status($due_day = 3) {
    $todayDay = (int)date('j');
    $daysInMonth = (int)date('t');
    
    // Status jatuh tempo
    // H-7 dari tanggal 3 berarti tanggal 26, 27, 28, 29, 30, 31 bulan lalu hingga tanggal 3
    // atau di awal bulan tanggal 1 - 3
    $is_within_7_days = false;
    $is_overdue = false;
    $days_left = 0;

    if ($todayDay <= $due_day) {
        $is_within_7_days = true;
        $days_left = $due_day - $todayDay;
        $is_overdue = ($days_left === 0);
    } elseif ($todayDay > ($daysInMonth - 7)) {
        // Akhir bulan (misal tgl 25-31) menuju tgl 3 bulan depan
        $is_within_7_days = true;
        $days_left = ($daysInMonth - $todayDay) + $due_day;
    } elseif ($todayDay > $due_day) {
        // Lewat tanggal 3 dan masih di bulan yang sama
        $is_overdue = true;
        $days_left = 0;
    }

    return [
        'is_due_soon' => $is_within_7_days,
        'is_overdue'  => $is_overdue,
        'days_left'   => $days_left,
        'due_day'     => $due_day
    ];
}

/**
 * Format nomor telepon Indonesia ke format WhatsApp internasional (628...)
 */
function format_phone_whatsapp($phone) {
    $clean = preg_replace('/[^0-9]/', '', (string)$phone);
    if (strpos($clean, '0') === 0) {
        $clean = '62' . substr($clean, 1);
    } elseif (strpos($clean, '62') !== 0) {
        $clean = '62' . $clean;
    }
    return $clean;
}

/**
 * Generate Link WhatsApp Ramah untuk Pengingat Pembayaran
 */
function create_wa_reminder_url($tenant_phone, $tenant_name, $unit_name, $amount, $period_display) {
    $wa_number = format_phone_whatsapp($tenant_phone);
    $text = "Halo Kak " . $tenant_name . ",\n\n"
          . "Salam hangat dari Herachan — Kontrakan Herachan.\n"
          . "Mengingatkan untuk tagihan sewa bulanan unit *" . $unit_name . "* periode *" . $period_display . "* sebesar *" . format_rupiah($amount) . "* (Jatuh tempo setiap tanggal 3).\n\n"
          . "Pembayaran dapat ditransfer ke:\n"
          . "🏦 " . BANK_NAME . "\n"
          . "No. Rekening: *" . BANK_ACCOUNT_DISPLAY . "*\n"
          . "Atas Nama: *" . BANK_ACCOUNT_HOLDER . "*\n\n"
          . "Setelah transfer, mohon konfirmasi melalui website Roomify atau kirim bukti di sini ya. Terima kasih banyak Kak! 😊🙏";
    return 'https://wa.me/' . $wa_number . '?text=' . rawurlencode($text);
}

/**
 * Generate Link WhatsApp untuk Tanya Ketersediaan Unit oleh Tamu
 */
function create_wa_inquiry_url($unit_name = '') {
    $wa_number = format_phone_whatsapp(OWNER_PHONE);
    $text = "Halo Herachan, saya tertarik dengan kontrakan di Roomify";
    if (!empty($unit_name)) {
        $text .= " khususnya unit: *" . $unit_name . "*";
    }
    $text .= ". Apakah unit tersebut masih tersedia untuk disurvei? Terima kasih!";
    return 'https://wa.me/' . $wa_number . '?text=' . rawurlencode($text);
}
