import React, { useState } from 'react';
import { Unit, Inquiry } from '../types';
import { OWNER_INFO } from '../data/initialData';
import { copyToClipboard } from '../lib/clipboard';
import { fireCelebration } from '../lib/confetti';
import { Phone, Mail, Send, Copy, Check, ShieldAlert, Sparkles } from 'lucide-react';

interface ContactViewProps {
  units: Unit[];
  onSendInquiry: (inquiry: Omit<Inquiry, 'id' | 'created_at' | 'status'>) => Promise<void> | void;
}

export const ContactView: React.FC<ContactViewProps> = ({ units, onSendInquiry }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [unitInterest, setUnitInterest] = useState('Semua Kawasan');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedBca, setCopiedBca] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !message) return;

    await onSendInquiry({
      name,
      phone,
      email,
      unit_interest: unitInterest,
      message,
    });

    fireCelebration(40, 50);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    }, 3000);
  };

  const handleCopyBca = async () => {
    const ok = await copyToClipboard(OWNER_INFO.bankAccountNo);
    if (ok) {
      setCopiedBca(true);
      setTimeout(() => setCopiedBca(false), 2000);
    }
  };

  const createDirectWaUrl = () => {
    const text = `Halo Herachan, saya ingin bertanya mengenai ketersediaan unit kontrakan di Roomify. Kapan waktu yang tepat untuk konsultasi / survei lokasi? Terima kasih!`;
    return `https://wa.me/62${OWNER_INFO.phoneRaw.replace(/^0/, '')}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-6">
      {/* TITLE */}
      <div>
        <span className="text-xs font-bold text-pink-700 bg-pink-100 px-3 py-1 rounded-full border border-pink-200">
          Kontak Resmi
        </span>
        <h1 className="text-xl sm:text-2xl font-black text-gray-900 mt-2">
          Hubungi Pemilik Kontrakan Herachan
        </h1>
        <p className="text-xs text-gray-600 mt-0.5">
          Konsultasi ketersediaan unit, jadwal survei lokasi, atau info administrasi sewa bersama Herachan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PROFIL PEMILIK & REKENING */}
        <div className="space-y-5 min-w-0">
          <div className="bg-gradient-to-br from-pink-50 via-rose-50 to-amber-50 rounded-3xl p-4 sm:p-6 border border-pink-200 shadow-sm space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-white text-3xl flex items-center justify-center shadow-xs border border-pink-100 shrink-0">
                👩‍💼
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-black text-gray-900">{OWNER_INFO.name}</h3>
                <span className="text-xs font-extrabold text-pink-700 bg-pink-100/80 px-2.5 py-0.5 rounded-full border border-pink-200 inline-block">
                  Pemilik Kontrakan
                </span>
                <p className="text-xs text-gray-600 mt-0.5">Pengelola 15 Unit Kontrakan Herachan</p>
              </div>
            </div>

            <p className="text-xs text-gray-700 leading-relaxed bg-white/70 p-3.5 rounded-2xl border border-pink-100">
              &quot;Kami berkomitmen menyediakan hunian kontrakan yang bersih, aman, bebas banjir, dan guyub rukun. Jangan ragu menghubungi saya untuk janji temu survei lokasi di RT 015, RT 001, atau RT 011.&quot;
            </p>

            <div className="space-y-2.5 text-xs">
              <a
                href={createDirectWaUrl()}
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] flex flex-wrap items-center justify-between gap-2 p-3.5 bg-white hover:bg-emerald-50 rounded-2xl border border-emerald-200 shadow-xs transition group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-gray-500 font-bold uppercase block">WhatsApp Resmi</span>
                    <div className="font-extrabold text-emerald-800 text-sm">{OWNER_INFO.phone}</div>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-lg group-hover:bg-emerald-200 transition shrink-0">
                  Chat WA &rarr;
                </span>
              </a>

              <div className="flex items-center gap-3 p-3.5 bg-white rounded-2xl border border-pink-100 shadow-xs min-w-0">
                <div className="w-9 h-9 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center font-bold shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] text-gray-500 font-bold uppercase block">Email</span>
                  <div className="font-bold text-gray-800 text-xs break-all">{OWNER_INFO.email}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200 shadow-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-amber-200 text-amber-950 flex items-center justify-center font-bold shrink-0">
                    🏦
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-amber-800 font-bold uppercase block">
                      {OWNER_INFO.bankName} (Pembayaran Resmi)
                    </span>
                    <div className="font-black text-gray-900 text-sm font-mono break-all">
                      {OWNER_INFO.bankAccountDisplay}
                    </div>
                    <div className="text-[11px] text-amber-900">a.n {OWNER_INFO.bankAccountHolder}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyBca}
                  className="min-h-[44px] flex items-center gap-1.5 bg-amber-200 hover:bg-amber-300 text-amber-950 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0"
                >
                  {copiedBca ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedBca ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* POLICY NOTE */}
          <div className="bg-amber-50 rounded-3xl p-5 border border-amber-200 text-xs text-amber-950 leading-relaxed space-y-1.5">
            <h4 className="font-bold text-amber-900 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" /> Ketentuan Akun Penyewa:
            </h4>
            <p>
              Untuk menjaga ketertiban data dan privasi penghuni, pendaftaran akun portal penyewa <strong>hanya dilakukan langsung oleh Herachan</strong> saat calon penyewa mulai melakukan akad kontrak sewa unit.
            </p>
          </div>
        </div>

        {/* FORMULIR TANYA KETERSEDIAAN UNIT */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-pink-200 shadow-sm flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center font-bold shrink-0">
                <Send className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-gray-900">
                  Formulir Tanya Ketersediaan Unit
                </h3>
                <p className="text-xs text-gray-600">
                  Tinggalkan pesan Anda, Herachan akan membalas ke nomor WhatsApp Anda.
                </p>
              </div>
            </div>

            {submitted && (
              <div
                role="status"
                className="my-3 p-4 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />
                Pesan Anda telah berhasil dikirimkan ke Herachan!
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 mt-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-bold text-gray-700 mb-1">
                  Nama Lengkap Anda *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Rian Anggara"
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-pink-300 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-bold text-gray-700 mb-1">
                    Nomor WhatsApp *
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-pink-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-bold text-gray-700 mb-1">
                    Email (Opsional)
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-pink-300 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-unit" className="block text-xs font-bold text-gray-700 mb-1">
                  Pilihan Unit atau Kawasan *
                </label>
                <select
                  id="contact-unit"
                  value={unitInterest}
                  onChange={(e) => setUnitInterest(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-pink-300 focus:outline-none bg-white"
                >
                  <option value="Semua Kawasan">-- Pilih Kawasan atau Unit --</option>
                  <optgroup label="Pilihan Kawasan">
                    <option value="Kawasan RT 015 (Tingkat 2 Lantai)">Kawasan RT 015 (Tingkat 2 Lantai)</option>
                    <option value="Kawasan RT 001 (Fasad Mandiri Asri)">Kawasan RT 001 (Fasad Mandiri Asri)</option>
                    <option value="Kawasan RT 011 (Deret 3 Pintu)">Kawasan RT 011 (Deret 3 Pintu)</option>
                  </optgroup>
                  <optgroup label="Unit Spesifik">
                    {units.map((u) => (
                      <option key={u.id} value={u.name}>
                        {u.name} ({u.status === 'tersedia' ? 'Tersedia' : 'Terisi'})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-bold text-gray-700 mb-1">
                  Pesan Pertanyaan / Usulan Survei *
                </label>
                <textarea
                  id="contact-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Contoh: Halo Herachan, apakah saya bisa survei unit RT 015 Lantai Atas hari Sabtu ini jam 2 siang?"
                  rows={3}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-pink-300 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white py-3 rounded-2xl text-xs font-bold shadow-md hover:shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Kirim Pertanyaan ke Pemilik
              </button>
            </form>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
            <span>Fast response pada jam 08.00 - 20.00 WIB</span>
            <span className="text-emerald-700 font-bold">Online</span>
          </div>
        </div>
      </div>
    </div>
  );
};
