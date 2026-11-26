import React, { useState } from 'react';
import { Unit, Report, User } from '../types';
import { OWNER_INFO } from '../data/initialData';
import { fireCelebration } from '../lib/confetti';
import { Wrench, Send, PhoneCall, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';

interface TenantReportViewProps {
  currentUser: User;
  unit: Unit | undefined;
  reports: Report[];
  onSubmitReport: (report: Omit<Report, 'id' | 'created_at' | 'status'>) => Promise<void> | void;
}

export const TenantReportView: React.FC<TenantReportViewProps> = ({
  currentUser,
  unit,
  reports,
  onSubmitReport,
}) => {
  const [type, setType] = useState<'Air' | 'Listrik' | 'Kunci' | 'Lainnya'>('Air');
  const [description, setDescription] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  const myReports = reports.filter(
    (r) => r.reporter_name === currentUser.name || r.unit_name === unit?.name
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description) return;

    await onSubmitReport({
      reporter_name: currentUser.name,
      reporter_phone: currentUser.phone,
      unit_name: unit?.name || 'Unit Kontrakan',
      type,
      description,
    });

    setDescription('');
    setSuccessMsg(true);
    fireCelebration(40, 50);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* TITLE */}
      <div>
        <span className="text-xs font-bold text-pink-700 bg-pink-100 px-3 py-1 rounded-full border border-pink-200">
          Layanan Penghuni
        </span>
        <h1 className="text-xl sm:text-2xl font-black text-gray-900 mt-2">
          Lapor Kerusakan &amp; Perbaikan Fasilitas
        </h1>
        <p className="text-xs text-gray-600 mt-0.5">
          Kendala air mampet, kran bocor, meteran listrik, atau grendel pintu? Laporkan langsung ke Herachan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* FORMULIR KERUSAKAN */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-4 sm:p-6 border border-pink-200 shadow-sm min-w-0">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center font-bold shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-extrabold text-gray-900">
                Formulir Laporan Kerusakan Baru
              </h3>
              <p className="text-xs text-gray-600">
                Teknisi / tukang langganan akan segera dijadwalkan ke lokasi.
              </p>
            </div>
          </div>

          {successMsg && (
            <div
              role="status"
              className="mb-4 p-4 rounded-2xl bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              Laporan Anda berhasil dikirimkan! Pemilik akan segera berkoordinasi dengan teknisi.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="rep-name" className="block text-xs font-bold text-gray-700 mb-1">
                  Nama Pelapor
                </label>
                <input
                  id="rep-name"
                  type="text"
                  value={currentUser.name}
                  readOnly
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs text-gray-700 font-medium"
                />
              </div>

              <div>
                <label htmlFor="rep-phone" className="block text-xs font-bold text-gray-700 mb-1">
                  Nomor WhatsApp
                </label>
                <input
                  id="rep-phone"
                  type="text"
                  value={currentUser.phone}
                  readOnly
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs text-gray-700 font-medium"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rep-unit" className="block text-xs font-bold text-gray-700 mb-1">
                Unit Kontrakan
              </label>
              <input
                id="rep-unit"
                type="text"
                value={unit?.name || 'Unit Kontrakan'}
                readOnly
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs text-gray-700 font-bold"
              />
            </div>

            <div>
              <span className="block text-xs font-bold text-gray-700 mb-1.5">
                Kategori Kerusakan *
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="group" aria-label="Kategori kerusakan">
                {[
                  { id: 'Air', label: '🚰 Air & Pipa' },
                  { id: 'Listrik', label: '⚡ Listrik & Lampu' },
                  { id: 'Kunci', label: '🔑 Kunci & Pintu' },
                  { id: 'Lainnya', label: '🛠️ Lainnya' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={type === cat.id}
                    onClick={() => setType(cat.id as 'Air' | 'Listrik' | 'Kunci' | 'Lainnya')}
                    className={`min-h-[44px] py-2 px-3 rounded-xl text-xs font-bold transition border cursor-pointer ${
                      type === cat.id
                        ? 'bg-pink-600 text-white border-pink-600 shadow-xs'
                        : 'bg-pink-50/50 hover:bg-pink-100/60 text-gray-700 border-pink-100'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="rep-desc" className="block text-xs font-bold text-gray-700 mb-1">
                Deskripsi Rinci Kerusakan *
              </label>
              <textarea
                id="rep-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan secara detail bagian yang rusak, gejala, dan sejak kapan terjadi..."
                rows={3}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-pink-300 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white py-3 rounded-2xl text-xs font-bold shadow-md hover:shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" /> Kirim Laporan Kerusakan
            </button>
          </form>
        </div>

        {/* INFO PENANGANAN & DARURAT */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-3xl p-5 border border-amber-200 shadow-xs space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" /> Tahapan Penanganan
            </h4>
            <div className="space-y-2.5 text-xs text-amber-900">
              <div className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-950 font-bold flex items-center justify-center text-[10px] shrink-0">
                  1
                </span>
                <span>
                  <strong>Menunggu:</strong> Laporan diterima Herachan dan diverifikasi.
                </span>
              </div>
              <div className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-950 font-bold flex items-center justify-center text-[10px] shrink-0">
                  2
                </span>
                <span>
                  <strong>Sedang Diproses:</strong> Tukang/teknisi dipanggil menuju lokasi.
                </span>
              </div>
              <div className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-950 font-bold flex items-center justify-center text-[10px] shrink-0">
                  3
                </span>
                <span>
                  <strong>Selesai:</strong> Fasilitas berfungsi normal kembali tanpa biaya tambahan.
                </span>
              </div>
            </div>
          </div>

          <div className="bg-rose-50 rounded-3xl p-5 border border-rose-200 shadow-xs space-y-2.5">
            <h4 className="text-xs font-black text-rose-950 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" /> Keadaan Darurat?
            </h4>
            <p className="text-xs text-rose-800 leading-relaxed">
              Jika pipa bocor deras atau kendala listrik mendesak, segera hubungi Herachan langsung via telepon/WA.
            </p>
            <a
              href={`https://wa.me/62${OWNER_INFO.phoneRaw.replace(/^0/, '')}`}
              target="_blank"
              rel="noreferrer"
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-[#16A34A] hover:bg-[#15803D] text-white px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs"
            >
              <PhoneCall className="w-3.5 h-3.5" /> WA Darurat ({OWNER_INFO.phone})
            </a>
          </div>
        </div>
      </div>

      {/* STATUS LAPORAN KERUSAKAN SAYA */}
      <div className="bg-white rounded-3xl border border-pink-100 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-gray-100">
          <h3 className="text-base font-extrabold text-gray-900">
            Status Laporan Kerusakan Saya
          </h3>
          <p className="text-xs text-gray-600">
            Pantau perkembangan pengerjaan perbaikan dari pemilik kontrakan.
          </p>
        </div>

        {/* MOBILE CARDS */}
        <div className="md:hidden divide-y divide-gray-100">
          {myReports.length === 0 ? (
            <div className="p-6 text-center text-xs text-gray-500">
              Belum ada laporan kerusakan. Fasilitas unit Anda dalam kondisi baik.
            </div>
          ) : (
            myReports.map((r) => (
              <div key={r.id} className="p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="bg-pink-50 text-pink-800 border border-pink-200 px-2.5 py-1 rounded-lg font-bold">
                    {r.type}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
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
                <p className="text-gray-700 break-words">{r.description}</p>
                {r.admin_note && (
                  <p className="text-gray-600 italic bg-gray-50 p-2 rounded-lg">
                    Catatan Herachan: {r.admin_note}
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        {/* DESKTOP TABLE */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-pink-50/60 text-pink-900 uppercase font-bold text-[10px] tracking-wider border-b border-pink-100">
              <tr>
                <th className="px-5 py-3.5">Kategori</th>
                <th className="px-5 py-3.5">Deskripsi Kendala</th>
                <th className="px-5 py-3.5">Status Penanganan</th>
                <th className="px-5 py-3.5">Catatan Pemilik (Herachan)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {myReports.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-gray-500">
                    Belum ada laporan kerusakan. Fasilitas unit Anda dalam kondisi baik.
                  </td>
                </tr>
              ) : (
                myReports.map((r) => (
                  <tr key={r.id} className="hover:bg-pink-50/20 transition">
                    <td className="px-5 py-4 font-bold text-gray-800">
                      <span className="bg-pink-50 text-pink-800 border border-pink-200 px-2.5 py-1 rounded-lg">
                        {r.type}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-700 max-w-sm">{r.description}</td>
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
                    <td className="px-5 py-4 text-gray-600 italic">
                      {r.admin_note || <span className="text-gray-400">-</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
