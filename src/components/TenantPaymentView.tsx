import React, { useState } from 'react';
import { Unit, Payment, User } from '../types';
import { OWNER_INFO } from '../data/initialData';
import { formatPeriodId, formatRupiah, getCurrentPeriod } from '../lib/period';
import { copyToClipboard } from '../lib/clipboard';
import { fireCelebration } from '../lib/confetti';
import { Copy, Check, Clock, CheckCircle, AlertCircle, Calendar, ShieldCheck, Upload, ExternalLink } from 'lucide-react';

interface TenantPaymentViewProps {
  currentUser: User;
  unit: Unit | undefined;
  payments: Payment[];
  onConfirmTransfer: (paymentId: number, note: string, proofFile?: File | null) => Promise<void>;
}

export const TenantPaymentView: React.FC<TenantPaymentViewProps> = ({
  currentUser,
  unit,
  payments,
  onConfirmTransfer,
}) => {
  const [copied, setCopied] = useState(false);
  const [proofNote, setProofNote] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentPeriod = getCurrentPeriod();
  const activePayment = payments.find(
    (p) => p.period === currentPeriod && p.unit_id === currentUser.unit_id
  );

  const myHistory = payments.filter((p) => p.unit_id === currentUser.unit_id);

  const handleCopyBca = async () => {
    const ok = await copyToClipboard(OWNER_INFO.bankAccountNo);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSubmitError('');
    const file = e.target.files?.[0] || null;
    if (!file) {
      setProofFile(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSubmitError('Ukuran foto bukti transfer maksimal 5 MB.');
      e.target.value = '';
      setProofFile(null);
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setSubmitError('Format bukti harus berupa gambar JPG, PNG, atau WEBP.');
      e.target.value = '';
      setProofFile(null);
      return;
    }
    setProofFile(file);
  };

  const handleSubmitConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePayment || !proofNote.trim()) return;

    setSubmitError('');
    setIsSubmitting(true);
    try {
      await onConfirmTransfer(activePayment.id, proofNote.trim(), proofFile);
      setProofNote('');
      setProofFile(null);
      fireCelebration(50, 60);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal mengirim konfirmasi transfer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* TITLE */}
      <div>
        <span className="text-xs font-bold text-pink-700 bg-pink-100 px-3 py-1 rounded-full border border-pink-200">
          Tagihan Sewa Kontrakan
        </span>
        <h1 className="text-xl sm:text-2xl font-black text-gray-900 mt-2">
          Informasi &amp; Pembayaran Sewa Bulanan
        </h1>
        <p className="text-xs text-gray-600 mt-0.5">
          Unit: <strong>{unit?.name || 'Unit Kontrakan'}</strong> &bull; Jatuh tempo tanggal{' '}
          <strong>{unit?.due_day || 3}</strong> tiap bulan
        </p>
      </div>

      {/* ACTIVE BILL & BANK DETAILS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ACTIVE BILL CARD */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-pink-200 shadow-sm flex flex-col justify-between min-w-0">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="text-xs font-extrabold text-pink-700 bg-pink-50 border border-pink-200 px-3 py-1 rounded-full">
                Periode: {formatPeriodId(currentPeriod)}
              </span>

              {activePayment?.status === 'lunas' ? (
                <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 font-black px-3 py-1 rounded-full text-xs">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Sudah Lunas
                </span>
              ) : activePayment?.status === 'menunggu_verifikasi' ? (
                <span className="inline-flex items-center gap-1 bg-sky-100 text-sky-800 font-black px-3 py-1 rounded-full text-xs animate-pulse">
                  <Clock className="w-3.5 h-3.5 text-sky-600" /> Menunggu Verifikasi
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 font-black px-3 py-1 rounded-full text-xs">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> Belum Bayar
                </span>
              )}
            </div>

            <h3 className="text-base sm:text-lg font-black text-gray-900">{unit?.name}</h3>
            <p className="text-xs text-gray-600">
              Penyewa: <strong>{currentUser.name}</strong> &bull; Biaya sewa dibayar per 1 bulan
            </p>

            <div className="my-5 p-4 sm:p-5 bg-gradient-to-r from-pink-50 to-amber-50 rounded-2xl border border-pink-100 text-center">
              <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">
                Total Tagihan Bulan Ini
              </span>
              <div className="text-2xl sm:text-3xl font-black text-rose-700 my-1">
                {formatRupiah(activePayment?.amount || unit?.price || 2000000)}
              </div>
              <span className="text-xs font-semibold text-amber-800 flex items-center justify-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                Jatuh tempo setiap tanggal {unit?.due_day || 3}
              </span>
            </div>
          </div>

          <div>
            {!activePayment ? (
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 text-center font-bold">
                Tagihan unit Anda untuk periode ini belum tersedia. Hubungi Herachan jika perlu bantuan.
              </div>
            ) : activePayment.status === 'lunas' ? (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900 text-center font-bold">
                🎉 Pembayaran sewa periode ini telah lunas dan diverifikasi oleh Herachan.
              </div>
            ) : activePayment.status === 'menunggu_verifikasi' ? (
              <div className="p-3.5 bg-sky-50 border border-sky-200 rounded-2xl text-xs text-sky-900 text-center font-bold space-y-1.5">
                <div>
                  ⏳ Konfirmasi transfer Anda telah dikirim. Pemilik sedang memverifikasi mutasi rekening BCA.
                </div>
                {activePayment.proof_image_url && (
                  <a
                    href={activePayment.proof_image_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center min-h-[44px] px-3 gap-1 text-sky-700 underline font-bold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Lihat Bukti Transfer Terunggah
                  </a>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmitConfirm} className="space-y-3">
                {submitError && (
                  <div
                    role="alert"
                    className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"
                  >
                    {submitError}
                  </div>
                )}

                <div>
                  <label htmlFor="payment-proof-note" className="block text-xs font-bold text-gray-700 mb-1">
                    Catatan / Nama Pengirim Transfer *
                  </label>
                  <input
                    id="payment-proof-note"
                    type="text"
                    value={proofNote}
                    onChange={(e) => setProofNote(e.target.value)}
                    placeholder="Contoh: Sudah tf via m-BCA a.n Budi jam 14.30"
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-pink-300 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="payment-proof-file" className="block text-xs font-bold text-gray-700 mb-1">
                    Foto / Screenshot Bukti Transfer (JPG/PNG/WEBP, maks 5 MB)
                  </label>
                  <label
                    htmlFor="payment-proof-file"
                    className="min-h-[44px] flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-pink-300 bg-pink-50/40 hover:bg-pink-50 text-xs text-gray-700 cursor-pointer transition"
                  >
                    <Upload className="w-4 h-4 text-pink-600 shrink-0" />
                    <span className="truncate">
                      {proofFile ? proofFile.name : 'Pilih foto bukti transfer (opsional)'}
                    </span>
                    <input
                      id="payment-proof-file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[44px] bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 disabled:opacity-60 text-white py-3 rounded-2xl text-xs font-bold shadow-md hover:shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  {isSubmitting ? 'Mengirim...' : 'Konfirmasi Telah Transfer'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* BANK BCA TRANSFER DETAILS */}
        <div className="bg-gradient-to-br from-[#FFFDF8] to-[#FFF9F0] rounded-3xl p-4 sm:p-6 border border-amber-200 shadow-sm flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-amber-200 text-amber-950 flex items-center justify-center font-black shrink-0">
                🏦
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-amber-950">
                  Rekening Resmi Pembayaran Kontrakan
                </h3>
                <p className="text-xs text-amber-800">
                  Transfer hanya ke rekening resmi Herachan
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-xs space-y-3">
              <div>
                <span className="text-[11px] font-bold text-amber-800 uppercase">Bank Tujuan</span>
                <div className="text-lg font-black text-gray-900">{OWNER_INFO.bankName}</div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-amber-800 uppercase">Nomor Rekening</span>
                <div className="flex flex-wrap items-center justify-between gap-2 mt-0.5">
                  <span className="text-xl sm:text-2xl font-black text-gray-900 tracking-wider font-mono break-all">
                    {OWNER_INFO.bankAccountDisplay}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyBca}
                    className="min-h-[44px] flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer border border-amber-300 shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin Rekening</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-amber-800 uppercase">Atas Nama</span>
                <div className="text-sm font-bold text-gray-800">{OWNER_INFO.bankAccountHolder}</div>
              </div>
            </div>

            <div className="mt-4 p-3.5 bg-amber-100/60 rounded-xl border border-amber-200 text-xs text-amber-950 leading-relaxed space-y-1">
              <div className="font-bold flex items-center gap-1 text-amber-900">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700 shrink-0" /> Langkah Pembayaran:
              </div>
              <ol className="list-decimal pl-4 space-y-0.5">
                <li>Transfer ke rekening BCA di atas melalui m-Banking / ATM / Internet Banking.</li>
                <li>Simpan struk / screenshot transaksi transfer Anda.</li>
                <li>Unggah bukti transfer &amp; klik tombol &quot;Konfirmasi Telah Transfer&quot;.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* RIWAYAT PEMBAYARAN */}
      <div className="bg-white rounded-3xl border border-pink-100 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-gray-100">
          <h3 className="text-base font-extrabold text-gray-900">
            Riwayat Pembayaran Bulanan Unit Ini
          </h3>
          <p className="text-xs text-gray-600">
            Rekap transaksi sewa sebelumnya yang tercatat di sistem Roomify
          </p>
        </div>

        {/* MOBILE CARDS */}
        <div className="md:hidden divide-y divide-gray-100">
          {myHistory.map((h) => (
            <div key={h.id} className="p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-gray-900">{formatPeriodId(h.period)}</span>
                {h.status === 'lunas' ? (
                  <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                    Lunas
                  </span>
                ) : h.status === 'menunggu_verifikasi' ? (
                  <span className="bg-sky-100 text-sky-800 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                    Menunggu
                  </span>
                ) : (
                  <span className="bg-amber-100 text-amber-800 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                    Belum Bayar
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-rose-700 text-sm">{formatRupiah(h.amount)}</span>
                <span className="text-gray-500">{h.payment_date || '-'}</span>
              </div>
              {h.proof_note && <div className="text-gray-600 italic break-words">{h.proof_note}</div>}
              {h.proof_image_url && (
                <a
                  href={h.proof_image_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center min-h-[44px] gap-1 text-pink-700 underline font-semibold"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Lihat Bukti Transfer
                </a>
              )}
            </div>
          ))}
        </div>

        {/* DESKTOP TABLE */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-pink-50/60 text-pink-900 uppercase font-bold text-[10px] tracking-wider border-b border-pink-100">
              <tr>
                <th className="px-5 py-3.5">Periode Sewa</th>
                <th className="px-5 py-3.5">Nominal</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Tanggal Bayar</th>
                <th className="px-5 py-3.5">Keterangan &amp; Bukti</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {myHistory.map((h) => (
                <tr key={h.id} className="hover:bg-pink-50/20 transition">
                  <td className="px-5 py-3.5 font-bold text-gray-900">{formatPeriodId(h.period)}</td>
                  <td className="px-5 py-3.5 font-black text-rose-700">{formatRupiah(h.amount)}</td>
                  <td className="px-5 py-3.5">
                    {h.status === 'lunas' ? (
                      <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[10px]">
                        Lunas
                      </span>
                    ) : h.status === 'menunggu_verifikasi' ? (
                      <span className="bg-sky-100 text-sky-800 font-bold px-2.5 py-0.5 rounded-full text-[10px]">
                        Menunggu
                      </span>
                    ) : (
                      <span className="bg-amber-100 text-amber-800 font-bold px-2.5 py-0.5 rounded-full text-[10px]">
                        Belum Bayar
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-gray-600">{h.payment_date || '-'}</td>
                  <td className="px-5 py-3.5 text-gray-600">
                    <div className="italic">{h.proof_note || '-'}</div>
                    {h.proof_image_url && (
                      <a
                        href={h.proof_image_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-pink-700 hover:underline font-semibold mt-0.5"
                      >
                        <ExternalLink className="w-3 h-3" /> Lihat Bukti
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
