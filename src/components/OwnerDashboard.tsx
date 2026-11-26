import React, { useState, useEffect } from 'react';
import { Unit, Payment, Report, Inquiry } from '../types';
import { OWNER_INFO } from '../data/initialData';
import { formatPeriodId, formatRupiah, getCurrentPeriod } from '../lib/period';
import { fireCelebration } from '../lib/confetti';
import {
  ShieldCheck,
  Plus,
  CheckCircle,
  Clock,
  AlertCircle,
  MessageCircle,
  Edit3,
  Trash2,
  UserPlus,
  Phone,
  ExternalLink,
} from 'lucide-react';

interface OwnerDashboardProps {
  units: Unit[];
  payments: Payment[];
  reports: Report[];
  inquiries: Inquiry[];
  onMarkPaid: (paymentId: number) => Promise<void> | void;
  onUpdateReportStatus: (
    reportId: number,
    status: 'Menunggu' | 'Sedang Diproses' | 'Selesai',
    note?: string
  ) => Promise<void> | void;
  onMarkInquiryReplied: (inquiryId: number) => Promise<void> | void;
  onOpenAddUnit: () => void;
  onOpenEditUnit: (unit: Unit) => void;
  onDeleteUnit: (unitId: number) => Promise<void> | void;
  onCreateTenantAccount: (tenantData: {
    name: string;
    email: string;
    pass: string;
    phone: string;
    unit_id: number;
  }) => Promise<{ ok: boolean; error?: string }>;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  units,
  payments,
  reports,
  inquiries,
  onMarkPaid,
  onUpdateReportStatus,
  onMarkInquiryReplied,
  onOpenAddUnit,
  onOpenEditUnit,
  onDeleteUnit,
  onCreateTenantAccount,
}) => {
  const [activeSection, setActiveSection] = useState<'tagihan' | 'laporan' | 'pesan' | 'unit' | 'akun'>('tagihan');

  // Tenant account creation state
  const [newTenantName, setNewTenantName] = useState('');
  const [newTenantEmail, setNewTenantEmail] = useState('');
  const [newTenantPassword, setNewTenantPassword] = useState('');
  const [newTenantPhone, setNewTenantPhone] = useState('');
  const [selectedUnitId, setSelectedUnitId] = useState<number>(units[0]?.id ?? 1);
  const [isCreatingTenant, setIsCreatingTenant] = useState(false);
  const [tenantError, setTenantError] = useState('');
  const [tenantCreatedSuccess, setTenantCreatedSuccess] = useState(false);

  // Editable admin notes per report
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});

  useEffect(() => {
    const firstAvailable = units.find((u) => u.status === 'tersedia')?.id ?? units[0]?.id;
    if (firstAvailable && !units.some((u) => u.id === selectedUnitId)) {
      setSelectedUnitId(firstAvailable);
    }
  }, [units, selectedUnitId]);

  const currentPeriod = getCurrentPeriod();
  const currentPeriodLabel = formatPeriodId(currentPeriod);

  // Stats calculation
  const totalUnits = units.length;
  const occupiedUnits = units.filter((u) => u.status === 'terisi').length;
  const availableUnits = totalUnits - occupiedUnits;

  const currentPeriodPayments = payments.filter((p) => p.period === currentPeriod);
  const paidPayments = currentPeriodPayments.filter((p) => p.status === 'lunas');
  const totalPaidAmount = paidPayments.reduce((acc, p) => acc + p.amount, 0);

  const pendingReports = reports.filter((r) => r.status !== 'Selesai').length;
  const unrepliedInquiries = inquiries.filter((i) => i.status === 'belum_dibalas').length;

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTenantName || !newTenantEmail || !newTenantPassword || !newTenantPhone || !selectedUnitId) return;

    setTenantError('');
    setTenantCreatedSuccess(false);
    setIsCreatingTenant(true);

    try {
      const result = await onCreateTenantAccount({
        name: newTenantName.trim(),
        email: newTenantEmail.trim(),
        pass: newTenantPassword,
        phone: newTenantPhone.trim(),
        unit_id: Number(selectedUnitId),
      });

      if (!result.ok) {
        setTenantError(result.error || 'Gagal membuat akun penyewa.');
        return;
      }

      fireCelebration(50, 50);
      setTenantCreatedSuccess(true);
      setNewTenantName('');
      setNewTenantEmail('');
      setNewTenantPassword('');
      setNewTenantPhone('');
      setTimeout(() => setTenantCreatedSuccess(false), 4000);
    } finally {
      setIsCreatingTenant(false);
    }
  };

  const getWaReminderUrl = (tenantPhone: string, tenantName: string, unitName: string, amount: number) => {
    const cleanPhone = tenantPhone.replace(/^0/, '62').replace(/[^0-9]/g, '');
    const text = `Halo Kak ${tenantName},\n\nSalam hangat dari Herachan — Kontrakan Herachan.\nMengingatkan untuk tagihan sewa bulanan unit *${unitName}* periode *${currentPeriodLabel}* sebesar *${formatRupiah(amount)}* (Jatuh tempo setiap tanggal 3).\n\nPembayaran dapat ditransfer ke:\n🏦 ${OWNER_INFO.bankName}\nNo. Rekening: *${OWNER_INFO.bankAccountDisplay}*\nAtas Nama: *${OWNER_INFO.bankAccountHolder}*\n\nSetelah transfer mohon konfirmasi di Roomify ya Kak. Terima kasih banyak! 😊🙏`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-6">
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-r from-amber-100 via-yellow-100 to-pink-100 p-4 sm:p-6 rounded-3xl border border-amber-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-900 bg-amber-200/90 px-3 py-1 rounded-full mb-2">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" /> Panel Manajemen Pemilik
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900">Dashboard Kontrakan Herachan</h1>
          <p className="text-xs text-gray-700 mt-1">
            Selamat bekerja, <strong>{OWNER_INFO.name}</strong> &bull; Rekap Operasional {currentPeriodLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={onOpenAddUnit}
            className="flex-1 sm:flex-initial min-h-[44px] flex items-center justify-center gap-1.5 bg-pink-600 hover:bg-pink-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tambah Unit Baru
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('akun')}
            className="flex-1 sm:flex-initial min-h-[44px] flex items-center justify-center gap-1.5 bg-amber-400 hover:bg-amber-500 text-amber-950 px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4" /> Buat Akun Penyewa
          </button>
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-pink-100 shadow-xs">
          <div className="text-xl sm:text-2xl font-black text-gray-900">{totalUnits} Unit</div>
          <div className="text-[11px] sm:text-xs font-bold text-gray-600 uppercase mt-0.5">Total Kontrakan</div>
          <div className="text-[11px] text-pink-700 font-medium mt-1">RT 015, RT 001, RT 011</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-pink-100 shadow-xs">
          <div className="text-xl sm:text-2xl font-black text-emerald-700">
            {occupiedUnits} <span className="text-xs font-medium text-gray-500">/ {totalUnits}</span>
          </div>
          <div className="text-[11px] sm:text-xs font-bold text-gray-600 uppercase mt-0.5">
            Unit Terisi ({occupiedUnits})
          </div>
          <div className="text-[11px] text-gray-600 mt-1">{availableUnits} Unit Siap Huni</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-pink-100 shadow-xs">
          <div className="text-xl sm:text-2xl font-black text-amber-700">
            {paidPayments.length} <span className="text-xs font-medium text-gray-500">Lunas</span>
          </div>
          <div className="text-[11px] sm:text-xs font-bold text-gray-600 uppercase mt-0.5">Tagihan Bulan Ini</div>
          <div className="text-[11px] text-amber-800 font-bold mt-1">
            {formatRupiah(totalPaidAmount)}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-pink-100 shadow-xs">
          <div className="text-xl sm:text-2xl font-black text-rose-700">
            {pendingReports} <span className="text-xs font-medium text-gray-500">Kerusakan</span>
          </div>
          <div className="text-[11px] sm:text-xs font-bold text-gray-600 uppercase mt-0.5">Laporan Aktif</div>
          <div className="text-[11px] text-sky-700 mt-1">{unrepliedInquiries} Pesan Tamu Baru</div>
        </div>
      </div>

      {/* TABS SELECTOR */}
      <div
        role="tablist"
        aria-label="Bagian dashboard pemilik"
        className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-pink-100 shadow-xs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'tagihan'}
          onClick={() => setActiveSection('tagihan')}
          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
            activeSection === 'tagihan'
              ? 'bg-pink-600 text-white shadow-xs'
              : 'text-gray-700 hover:bg-pink-50'
          }`}
        >
          💳 Verifikasi Pembayaran ({currentPeriodPayments.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'laporan'}
          onClick={() => setActiveSection('laporan')}
          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
            activeSection === 'laporan'
              ? 'bg-pink-600 text-white shadow-xs'
              : 'text-gray-700 hover:bg-pink-50'
          }`}
        >
          🛠️ Laporan Kerusakan ({pendingReports} Menunggu)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'pesan'}
          onClick={() => setActiveSection('pesan')}
          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
            activeSection === 'pesan'
              ? 'bg-pink-600 text-white shadow-xs'
              : 'text-gray-700 hover:bg-pink-50'
          }`}
        >
          💬 Pesan Calon Penyewa ({unrepliedInquiries} Baru)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'unit'}
          onClick={() => setActiveSection('unit')}
          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
            activeSection === 'unit'
              ? 'bg-pink-600 text-white shadow-xs'
              : 'text-gray-700 hover:bg-pink-50'
          }`}
        >
          🏠 Kelola {units.length} Unit
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'akun'}
          onClick={() => setActiveSection('akun')}
          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
            activeSection === 'akun'
              ? 'bg-amber-400 text-amber-950 font-black shadow-xs'
              : 'text-amber-800 hover:bg-amber-50'
          }`}
        >
          👤 Buat Akun Penyewa
        </button>
      </div>

      {/* SECTION 1: VERIFIKASI PEMBAYARAN */}
      {activeSection === 'tagihan' && (
        <div className="bg-white rounded-3xl border border-pink-100 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-base font-extrabold text-gray-900">
                Verifikasi Pembayaran Sewa Periode {currentPeriodLabel}
              </h3>
              <p className="text-xs text-gray-600">
                Jatuh tempo setiap tanggal 3. Anda dapat menandai lunas atau mengirim pengingat via WhatsApp.
              </p>
            </div>
            <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
              {paidPayments.length} Lunas / {currentPeriodPayments.length} Tagihan
            </span>
          </div>

          {/* MOBILE CARDS */}
          <div className="md:hidden divide-y divide-gray-100">
            {currentPeriodPayments.length === 0 ? (
              <div className="p-6 text-center text-xs text-gray-500">
                Belum ada data tagihan untuk periode {currentPeriodLabel}.
              </div>
            ) : (
              currentPeriodPayments.map((p) => {
                const unit = units.find((u) => u.id === p.unit_id);
                const tenantPhone = unit?.tenant_phone || '';
                const tenantName = unit?.tenant_name || 'Penghuni';
                return (
                  <div key={p.id} className="p-4 space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-gray-900">{unit?.name}</div>
                        <div className="text-[11px] text-gray-500">
                          {tenantName} &bull; {tenantPhone || '-'}
                        </div>
                      </div>
                      {p.status === 'lunas' ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[11px] shrink-0">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Lunas
                        </span>
                      ) : p.status === 'menunggu_verifikasi' ? (
                        <span className="inline-flex items-center gap-1 bg-sky-100 text-sky-800 font-bold px-2.5 py-0.5 rounded-full text-[11px] shrink-0">
                          <Clock className="w-3.5 h-3.5 text-sky-600" /> Cek
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 font-bold px-2.5 py-0.5 rounded-full text-[11px] shrink-0">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> Belum Bayar
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-rose-700 text-sm">{formatRupiah(p.amount)}</span>
                      <span className="text-[11px] text-gray-500">Tgl {unit?.due_day}</span>
                    </div>

                    {(p.proof_note || p.proof_image_url) && (
                      <div className="bg-gray-50 p-2.5 rounded-xl space-y-1">
                        {p.proof_note && <div className="text-gray-700 break-words">{p.proof_note}</div>}
                        {p.proof_image_url && (
                          <a
                            href={p.proof_image_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center min-h-[36px] gap-1 text-pink-700 underline font-bold"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> Lihat Bukti Transfer
                          </a>
                        )}
                      </div>
                    )}

                    {p.status !== 'lunas' && (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            onMarkPaid(p.id);
                            fireCelebration(30, 40);
                          }}
                          className="flex-1 min-h-[44px] bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                        >
                          Tandai Lunas
                        </button>
                        {tenantPhone && (
                          <a
                            href={getWaReminderUrl(tenantPhone, tenantName, unit?.name || '', p.amount)}
                            target="_blank"
                            rel="noreferrer"
                            className="min-h-[44px] min-w-[44px] bg-[#16A34A] hover:bg-[#15803D] text-white px-3.5 py-2 rounded-xl text-xs font-bold transition inline-flex items-center justify-center gap-1"
                          >
                            <MessageCircle className="w-4 h-4" /> WA
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* DESKTOP TABLE */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-pink-50/60 text-pink-900 uppercase font-bold text-[10px] tracking-wider border-b border-pink-100">
                <tr>
                  <th className="px-5 py-3.5">Unit Kontrakan</th>
                  <th className="px-5 py-3.5">Penyewa &amp; WA</th>
                  <th className="px-5 py-3.5">Nominal Sewa</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Catatan &amp; Bukti</th>
                  <th className="px-5 py-3.5 text-right">Aksi Pemilik</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {currentPeriodPayments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-gray-500">
                      Belum ada data tagihan untuk periode {currentPeriodLabel}.
                    </td>
                  </tr>
                ) : (
                  currentPeriodPayments.map((p) => {
                    const unit = units.find((u) => u.id === p.unit_id);
                    const tenantPhone = unit?.tenant_phone || '';
                    const tenantName = unit?.tenant_name || 'Penghuni';

                    return (
                      <tr key={p.id} className="hover:bg-pink-50/20 transition">
                        <td className="px-5 py-4 font-bold text-gray-900">
                          {unit?.name}
                          <div className="text-[11px] text-gray-500 font-normal">
                            {unit?.location} (Tgl {unit?.due_day})
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-bold text-gray-800">{tenantName}</div>
                          <div className="text-[11px] text-gray-500">{tenantPhone || '-'}</div>
                        </td>
                        <td className="px-5 py-4 font-black text-rose-700">
                          {formatRupiah(p.amount)}
                        </td>
                        <td className="px-5 py-4">
                          {p.status === 'lunas' ? (
                            <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Lunas
                            </span>
                          ) : p.status === 'menunggu_verifikasi' ? (
                            <span className="inline-flex items-center gap-1 bg-sky-100 text-sky-800 font-bold px-2.5 py-0.5 rounded-full text-[11px] animate-pulse">
                              <Clock className="w-3.5 h-3.5 text-sky-600" /> Menunggu Cek
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                              <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> Belum Bayar
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-gray-600 max-w-xs">
                          <div className="truncate">{p.proof_note || <span className="text-gray-400">-</span>}</div>
                          {p.proof_image_url && (
                            <a
                              href={p.proof_image_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-pink-700 hover:underline font-bold mt-0.5"
                            >
                              <ExternalLink className="w-3 h-3" /> Lihat Bukti
                            </a>
                          )}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {p.status !== 'lunas' ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onMarkPaid(p.id);
                                    fireCelebration(30, 40);
                                  }}
                                  className="min-h-[38px] bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-xs cursor-pointer"
                                >
                                  Tandai Lunas
                                </button>

                                {tenantPhone && (
                                  <a
                                    href={getWaReminderUrl(tenantPhone, tenantName, unit?.name || '', p.amount)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="min-h-[38px] bg-[#16A34A] hover:bg-[#15803D] text-white px-2.5 py-1.5 rounded-lg text-xs font-bold transition inline-flex items-center gap-1"
                                    title="Kirim pengingat WhatsApp"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" /> WA
                                  </a>
                                )}
                              </>
                            ) : (
                              <span className="text-emerald-700 font-bold text-[11px] flex items-center gap-1 justify-end">
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Terverifikasi
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 2: KELOLA LAPORAN KERUSAKAN */}
      {activeSection === 'laporan' && (
        <div className="bg-white rounded-3xl border border-pink-100 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-gray-100">
            <h3 className="text-base font-extrabold text-gray-900">Kelola Laporan Kerusakan Unit</h3>
            <p className="text-xs text-gray-600">
              Ubah status perbaikan fasilitas (Menunggu / Sedang Diproses / Selesai) beserta catatan teknisi.
            </p>
          </div>

          {/* MOBILE CARDS */}
          <div className="md:hidden divide-y divide-gray-100">
            {reports.map((r) => {
              const noteValue = noteDrafts[r.id] ?? r.admin_note ?? '';
              return (
                <div key={r.id} className="p-4 space-y-3 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-gray-900">{r.reporter_name}</div>
                      <div className="text-[11px] text-pink-700 font-medium">{r.unit_name}</div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold shrink-0 ${
                        r.status === 'Selesai'
                          ? 'bg-emerald-100 text-emerald-800'
                          : r.status === 'Sedang Diproses'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="bg-pink-50 text-pink-800 border border-pink-200 px-2 py-0.5 rounded-md font-bold">
                      {r.type}
                    </span>
                    <a
                      href={`https://wa.me/${r.reporter_phone.replace(/^0/, '62')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-700 font-bold inline-flex items-center gap-1"
                    >
                      <Phone className="w-3 h-3" /> {r.reporter_phone}
                    </a>
                  </div>

                  <p className="text-gray-700 bg-gray-50 p-2.5 rounded-xl break-words">{r.description}</p>

                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        aria-label={`Catatan teknisi untuk laporan ${r.reporter_name}`}
                        value={noteValue}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))
                        }
                        placeholder="Catatan teknisi..."
                        className="flex-1 min-w-0 min-h-[44px] px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-300"
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateReportStatus(r.id, r.status, noteValue)}
                        className="min-h-[44px] px-3.5 bg-pink-50 hover:bg-pink-100 text-pink-800 rounded-xl text-xs font-bold cursor-pointer shrink-0"
                      >
                        Simpan
                      </button>
                    </div>

                    <select
                      aria-label={`Status laporan ${r.reporter_name}`}
                      value={r.status}
                      onChange={(e) =>
                        onUpdateReportStatus(
                          r.id,
                          e.target.value as 'Menunggu' | 'Sedang Diproses' | 'Selesai',
                          noteValue || 'Dipantau oleh Herachan'
                        )
                      }
                      className="w-full min-h-[44px] px-3 py-2 text-xs font-bold rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-pink-300"
                    >
                      <option value="Menunggu">Menunggu</option>
                      <option value="Sedang Diproses">Sedang Diproses</option>
                      <option value="Selesai">Selesai</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>

          {/* DESKTOP TABLE */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-pink-50/60 text-pink-900 uppercase font-bold text-[10px] tracking-wider border-b border-pink-100">
                <tr>
                  <th className="px-5 py-3.5">Pelapor &amp; Unit</th>
                  <th className="px-5 py-3.5">Jenis Kendala</th>
                  <th className="px-5 py-3.5">Deskripsi Kerusakan</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Catatan Teknisi</th>
                  <th className="px-5 py-3.5 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {reports.map((r) => {
                  const noteValue = noteDrafts[r.id] ?? r.admin_note ?? '';
                  return (
                    <tr key={r.id} className="hover:bg-pink-50/20 transition">
                      <td className="px-5 py-4">
                        <div className="font-bold text-gray-900">{r.reporter_name}</div>
                        <div className="text-[11px] text-pink-700 font-medium">{r.unit_name}</div>
                        <a
                          href={`https://wa.me/${r.reporter_phone.replace(/^0/, '62')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-emerald-700 hover:underline flex items-center gap-1 mt-0.5"
                        >
                          <Phone className="w-3 h-3" /> {r.reporter_phone}
                        </a>
                      </td>
                      <td className="px-5 py-4 font-bold text-gray-700">{r.type}</td>
                      <td className="px-5 py-4 text-gray-600 max-w-xs">{r.description}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            r.status === 'Selesai'
                              ? 'bg-emerald-100 text-emerald-800'
                              : r.status === 'Sedang Diproses'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 max-w-xs">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            aria-label={`Catatan teknisi untuk ${r.reporter_name}`}
                            value={noteValue}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))
                            }
                            placeholder="Catatan teknisi..."
                            className="w-40 px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-300"
                          />
                          <button
                            type="button"
                            onClick={() => onUpdateReportStatus(r.id, r.status, noteValue)}
                            className="px-2.5 py-1.5 bg-pink-50 hover:bg-pink-100 text-pink-800 rounded-lg text-[11px] font-bold cursor-pointer"
                          >
                            Simpan
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <select
                          aria-label={`Ubah status laporan ${r.reporter_name}`}
                          value={r.status}
                          onChange={(e) =>
                            onUpdateReportStatus(
                              r.id,
                              e.target.value as 'Menunggu' | 'Sedang Diproses' | 'Selesai',
                              noteValue || 'Dipantau oleh Herachan'
                            )
                          }
                          className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-pink-300"
                        >
                          <option value="Menunggu">Menunggu</option>
                          <option value="Sedang Diproses">Sedang Diproses</option>
                          <option value="Selesai">Selesai</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 3: PESAN CALON PENYEWA */}
      {activeSection === 'pesan' && (
        <div className="bg-white rounded-3xl border border-pink-100 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-gray-100">
            <h3 className="text-base font-extrabold text-gray-900">
              Pertanyaan &amp; Permintaan Survei Masuk
            </h3>
            <p className="text-xs text-gray-600">
              Daftar pesan dari calon penyewa yang mengisi formulir di Roomify.
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            {inquiries.map((inq) => (
              <div key={inq.id} className="p-4 sm:p-5 hover:bg-pink-50/20 transition flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-gray-900 text-sm">{inq.name}</span>
                    <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold">
                      Minat: {inq.unit_interest}
                    </span>
                    {inq.status === 'sudah_dibalas' ? (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md whitespace-nowrap">
                        Sudah Dibalas
                      </span>
                    ) : (
                      <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-md whitespace-nowrap">
                        Belum Dibalas
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-700 bg-gray-50 p-2.5 rounded-xl border border-gray-100 max-w-xl break-words">
                    &quot;{inq.message}&quot;
                  </p>
                  <div className="text-[11px] text-gray-500 break-all">
                    WA: {inq.phone} {inq.email ? `• Email: ${inq.email}` : ''}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={`https://wa.me/${inq.phone.replace(/^0/, '62')}?text=${encodeURIComponent(
                      `Halo Kak ${inq.name}, saya Herachan merespons pertanyaan kontrakan ${inq.unit_interest}...`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] flex items-center gap-1.5 bg-[#16A34A] hover:bg-[#15803D] text-white px-3.5 py-2 rounded-xl text-xs font-bold transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Balas WhatsApp
                  </a>

                  {inq.status !== 'sudah_dibalas' && (
                    <button
                      type="button"
                      onClick={() => onMarkInquiryReplied(inq.id)}
                      className="min-h-[44px] px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      Tandai Selesai
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: KELOLA UNIT */}
      {activeSection === 'unit' && (
        <div className="bg-white rounded-3xl border border-pink-100 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-base font-extrabold text-gray-900">
                Kelola {units.length} Unit Kontrakan
              </h3>
              <p className="text-xs text-gray-600">
                Ubah informasi sewa, harga, penghuni, atau status unit kontrakan.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAddUnit}
              className="min-h-[44px] flex items-center gap-1.5 bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Unit
            </button>
          </div>

          {/* MOBILE CARDS */}
          <div className="md:hidden divide-y divide-gray-100">
            {units.map((u) => (
              <div key={u.id} className="p-4 flex gap-3 items-start text-xs">
                <img
                  src={u.image}
                  alt={u.name}
                  loading="lazy"
                  decoding="async"
                  className="w-16 h-14 object-cover rounded-xl border border-gray-200 shrink-0"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      '/assets/aistudio/kontrakan_tingkat_3atas_3bawah_99fba7cc.jpg';
                  }}
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-gray-900 leading-snug">{u.name}</div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase shrink-0 ${
                        u.status === 'tersedia'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {u.status}
                    </span>
                  </div>
                  <div className="font-black text-rose-700">{formatRupiah(u.price)} / bln</div>
                  <div className="text-[11px] text-gray-600">
                    {u.tenant_name ? `Penghuni: ${u.tenant_name}` : 'Kosong'} &bull; Tgl {u.due_day}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenEditUnit(u)}
                      className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl font-bold cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Hapus unit ${u.name}?`)) {
                          onDeleteUnit(u.id);
                        }
                      }}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl cursor-pointer"
                      aria-label={`Hapus ${u.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* DESKTOP TABLE */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-pink-50/60 text-pink-900 uppercase font-bold text-[10px] tracking-wider border-b border-pink-100">
                <tr>
                  <th className="px-4 py-3.5">Foto</th>
                  <th className="px-4 py-3.5">Nama Unit &amp; Lokasi</th>
                  <th className="px-4 py-3.5">Harga / Bln</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Penghuni Aktif</th>
                  <th className="px-4 py-3.5">Jatuh Tempo</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {units.map((u) => (
                  <tr key={u.id} className="hover:bg-pink-50/20 transition">
                    <td className="px-4 py-3">
                      <img
                        src={u.image}
                        alt={u.name}
                        loading="lazy"
                        decoding="async"
                        className="w-12 h-9 object-cover rounded-lg border border-gray-200"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            '/assets/aistudio/kontrakan_tingkat_3atas_3bawah_99fba7cc.jpg';
                        }}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-gray-900">{u.name}</div>
                      <div className="text-[10px] text-gray-500">
                        {u.location} &bull; {u.floor_type}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-black text-rose-700">{formatRupiah(u.price)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          u.status === 'tersedia'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800">{u.tenant_name || '-'}</div>
                      <div className="text-[10px] text-gray-500">{u.tenant_phone || ''}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-600">Tgl {u.due_day}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenEditUnit(u)}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center text-amber-700 hover:bg-amber-50 rounded-lg transition cursor-pointer"
                          title="Edit Unit"
                          aria-label={`Edit ${u.name}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Hapus unit ${u.name}?`)) {
                              onDeleteUnit(u.id);
                            }
                          }}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          title="Hapus Unit"
                          aria-label={`Hapus ${u.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 5: BUAT AKUN PENYEWA BARU (KHUSUS PEMILIK) */}
      {activeSection === 'akun' && (
        <div className="bg-gradient-to-br from-amber-50 via-yellow-50 to-pink-50 p-4 sm:p-8 rounded-3xl border border-amber-300 shadow-sm max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-300 text-amber-950 flex items-center justify-center font-bold text-xl shadow-xs shrink-0">
              👤
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-black text-amber-950">
                Pendaftaran Akun Penyewa Baru
              </h3>
              <p className="text-xs text-amber-900 font-medium">
                Aturan Roomify: <strong>Hanya Herachan yang berhak mendaftarkan akun penyewa</strong> saat mulai sewa.
              </p>
            </div>
          </div>

          {tenantError && (
            <div role="alert" className="mt-4 p-4 rounded-2xl bg-rose-100 border border-rose-300 text-rose-900 text-xs font-bold">
              ❌ {tenantError}
            </div>
          )}

          {tenantCreatedSuccess && (
            <div
              role="status"
              className="mt-4 p-4 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0" />
              Akun penyewa baru berhasil dibuat! Status unit otomatis diupdate menjadi &quot;Terisi&quot;.
            </div>
          )}

          <form onSubmit={handleCreateTenant} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="new-tenant-name" className="block text-xs font-bold text-gray-700 mb-1">
                  Nama Lengkap Penyewa *
                </label>
                <input
                  id="new-tenant-name"
                  type="text"
                  value={newTenantName}
                  onChange={(e) => setNewTenantName(e.target.value)}
                  placeholder="Contoh: Rian Anggara"
                  required
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-amber-200 bg-white text-xs focus:ring-2 focus:ring-amber-300 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="new-tenant-email" className="block text-xs font-bold text-gray-700 mb-1">
                  Email untuk Masuk (Login) *
                </label>
                <input
                  id="new-tenant-email"
                  type="email"
                  inputMode="email"
                  value={newTenantEmail}
                  onChange={(e) => setNewTenantEmail(e.target.value)}
                  placeholder="Contoh: rian@example.com"
                  required
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-amber-200 bg-white text-xs focus:ring-2 focus:ring-amber-300 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="new-tenant-pass" className="block text-xs font-bold text-gray-700 mb-1">
                  Kata Sandi Awal (min. 6 karakter) *
                </label>
                <input
                  id="new-tenant-pass"
                  type="text"
                  value={newTenantPassword}
                  onChange={(e) => setNewTenantPassword(e.target.value)}
                  placeholder="Contoh: rian1234"
                  minLength={6}
                  required
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-amber-200 bg-white text-xs focus:ring-2 focus:ring-amber-300 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="new-tenant-phone" className="block text-xs font-bold text-gray-700 mb-1">
                  Nomor WhatsApp Penyewa *
                </label>
                <input
                  id="new-tenant-phone"
                  type="tel"
                  inputMode="tel"
                  value={newTenantPhone}
                  onChange={(e) => setNewTenantPhone(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  required
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-amber-200 bg-white text-xs focus:ring-2 focus:ring-amber-300 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="new-tenant-unit" className="block text-xs font-bold text-gray-700 mb-1">
                Tautkan ke Unit Kontrakan *
              </label>
              <select
                id="new-tenant-unit"
                value={selectedUnitId}
                onChange={(e) => setSelectedUnitId(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-amber-200 bg-white text-xs focus:ring-2 focus:ring-amber-300 focus:outline-none font-medium"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} — {formatRupiah(u.price)}/bln ({u.status === 'tersedia' ? '🟢 Tersedia' : '🔴 Terisi'})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={isCreatingTenant}
              className="w-full min-h-[44px] bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-500 hover:to-yellow-500 disabled:opacity-60 text-amber-950 py-3 rounded-2xl text-xs font-black shadow-md hover:shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              {isCreatingTenant ? 'Membuat Akun...' : 'Simpan & Buat Akun Penyewa Baru'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
