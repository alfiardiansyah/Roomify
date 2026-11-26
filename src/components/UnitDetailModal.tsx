import React, { useState } from 'react';
import { Unit, Inquiry, User } from '../types';
import { OWNER_INFO } from '../data/initialData';
import { X, Check, MapPin, Zap, Droplets, Calendar, MessageCircle, Send, Sparkles, Edit3 } from 'lucide-react';

interface UnitDetailModalProps {
  unit: Unit | null;
  onClose: () => void;
  currentUser: User | null;
  onSendInquiry: (inquiry: Omit<Inquiry, 'id' | 'created_at' | 'status'>) => void;
  onEditUnit?: (unit: Unit) => void;
}

export const UnitDetailModal: React.FC<UnitDetailModalProps> = ({
  unit,
  onClose,
  currentUser,
  onSendInquiry,
  onEditUnit,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!unit) return null;

  const facilitiesList = unit.facilities.split(',').map((f) => f.trim()).filter(Boolean);

  const formatRupiah = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !message) return;

    onSendInquiry({
      name,
      phone,
      email,
      unit_interest: unit.name,
      message,
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2200);
  };

  const createWaUrl = () => {
    const text = `Halo Herachan, saya tertarik ingin survei unit kontrakan: *${unit.name}* (Biaya ${formatRupiah(unit.price)}/bln). Apakah jadwal survei masih tersedia? Terima kasih!`;
    return `https://wa.me/62${OWNER_INFO.phoneRaw.replace(/^0/, '')}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-3xl shadow-2xl overflow-hidden border border-pink-200 flex flex-col my-auto">
        {/* HEADER BAR */}
        <div className="bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 px-6 py-4 border-b border-pink-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-pink-700 bg-pink-100 px-3 py-1 rounded-full border border-pink-200">
              Unit ID #{unit.id}
            </span>
            <span className="text-xs font-semibold text-gray-500">
              Kawasan {unit.location} &bull; {unit.floor_type}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {currentUser?.role === 'owner' && onEditUnit && (
              <button
                onClick={() => {
                  onClose();
                  onEditUnit(unit);
                }}
                className="flex items-center gap-1.5 bg-amber-200 hover:bg-amber-300 text-amber-950 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit Unit
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-white rounded-xl transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* BODY (SCROLLABLE) */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* IMAGE PREVIEW */}
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden border border-pink-100 shadow-md h-72 bg-gray-100">
                <img
                  src={unit.image}
                  alt={unit.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      '/assets/aistudio/kontrakan_tingkat_3atas_3bawah_99fba7cc.jpg';
                  }}
                />
                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-gray-800 shadow-sm flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-pink-600" />
                  {unit.location} ({unit.floor_type})
                </div>

                <div
                  className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider text-white shadow-md ${
                    unit.status === 'tersedia' ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                >
                  {unit.status === 'tersedia' ? 'Tersedia' : 'Terisi'}
                </div>
              </div>

              {/* QUICK PRICE CARD */}
              <div className="bg-gradient-to-br from-pink-50 via-rose-50 to-amber-50 p-4 rounded-2xl border border-pink-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-500">Biaya Sewa Bulanan</span>
                  <div className="text-2xl font-black text-rose-700">
                    {formatRupiah(unit.price)}
                    <span className="text-xs font-normal text-gray-600 ml-1">/ bulan</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-amber-800 flex items-center gap-1 justify-end">
                    <Calendar className="w-3.5 h-3.5 text-amber-600" /> Jatuh Tempo:
                  </span>
                  <div className="text-sm font-extrabold text-amber-950">
                    Setiap Tgl {unit.due_day}
                  </div>
                </div>
              </div>
            </div>

            {/* DETAILS & SPECIFICATIONS */}
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-gray-900 leading-tight">
                  {unit.name}
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Dikelola langsung oleh Herachan
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Deskripsi Unit
                </h4>
                <p className="text-sm text-gray-700 leading-relaxed bg-gray-50/70 p-3.5 rounded-xl border border-gray-100">
                  {unit.description}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Fasilitas & Utilitas
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {facilitiesList.map((fac, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 p-2 bg-pink-50/50 rounded-xl border border-pink-100 font-medium text-gray-800"
                    >
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{fac}</span>
                    </div>
                  ))}
                  <div className="flex items-center gap-2 p-2 bg-amber-50/60 rounded-xl border border-amber-200 font-medium text-amber-900">
                    <Zap className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{unit.electricity_type || 'Token 1300W'}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-sky-50/60 rounded-xl border border-sky-200 font-medium text-sky-900">
                    <Droplets className="w-4 h-4 text-sky-600 shrink-0" />
                    <span>{unit.water_type || 'Air Bersih Jetpump'}</span>
                  </div>
                </div>
              </div>

              {/* TENANT INFO (ONLY FOR OWNER) */}
              {currentUser?.role === 'owner' && unit.status === 'terisi' && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1">
                  <span className="font-bold text-amber-900 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Data Penghuni Aktif (Khusus Pemilik):
                  </span>
                  <div className="text-gray-800">
                    Nama: <strong>{unit.tenant_name || '-'}</strong> &bull; WA:{' '}
                    <strong>{unit.tenant_phone || '-'}</strong>
                  </div>
                </div>
              )}

              {/* WHATSAPP CTA BUTTON */}
              <div className="pt-2">
                <a
                  href={createWaUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white py-3 rounded-2xl text-sm font-bold shadow-md hover:shadow-lg transition flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  Hubungi Pemilik via WhatsApp (Herachan)
                </a>
              </div>
            </div>
          </div>

          {/* FORM TANYA KETERSEDIAAN / JADWAL SURVEI */}
          <div className="mt-6 pt-6 border-t border-pink-100">
            <div className="bg-gradient-to-r from-[#FFF5F7] to-[#FEFCE8] p-5 rounded-2xl border border-pink-200">
              <h3 className="text-base font-extrabold text-pink-900 flex items-center gap-2 mb-1">
                <Send className="w-4 h-4 text-pink-600" /> Tanya Ketersediaan / Usulkan Jadwal Survei
              </h3>
              <p className="text-xs text-gray-600 mb-4">
                Pesan Anda akan masuk langsung ke dashboard Herachan.
              </p>

              {submitted ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs text-center font-bold">
                  🎉 Pesan Anda telah terkirim ke Herachan! Pemilik akan segera menghubungi Anda.
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        Nama Lengkap Anda *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Contoh: Rian Anggara"
                        required
                        className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        Nomor WhatsApp *
                      </label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        required
                        className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-300 bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Pesan Pertanyaan atau Rencana Survei *
                    </label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Contoh: Halo Herachan, saya tertarik dengan unit ini. Boleh survei hari Sabtu jam 2 siang?"
                      rows={2}
                      required
                      className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-300 bg-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="bg-pink-600 hover:bg-pink-700 text-white px-5 py-2 rounded-xl text-xs font-bold transition shadow-sm hover:shadow cursor-pointer flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" /> Kirim Pesan ke Pemilik
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
