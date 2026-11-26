import React, { useState, useEffect } from 'react';
import { Unit } from '../types';
import { X, Save, Building, Image as ImageIcon } from 'lucide-react';

interface UnitEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  unit: Unit | null;
  onSave: (unitData: Partial<Unit>) => void;
}

const IMAGE_OPTIONS = [
  {
    label: 'RT 015 — Tingkat 2 Lantai (Sama untuk 6 Unit Atas & Bawah)',
    url: '/assets/aistudio/kontrakan_tingkat_3atas_3bawah_99fba7cc.jpg',
  },
  {
    label: 'RT 011 — Deret 3 Pintu Kanopi Biru',
    url: '/assets/aistudio/kontrakan_3deret_gang_jkt_e98a5d36.jpg',
  },
  {
    label: 'RT 001 — Unit 1 Teras Asri Kuning',
    url: '/assets/aistudio/kontrakan_mandiri_satu_teras_6516fb4a.jpg',
  },
  {
    label: 'RT 001 — Unit 2 Patio Keramik Biru',
    url: '/assets/aistudio/kontrakan_mandiri_satu_patio_1b54f72f.jpg',
  },
  {
    label: 'RT 001 — Unit 3 Genteng Klasik & Bougenville',
    url: '/assets/aistudio/kontrakan_mandiri_satu_genteng_368c16d8.jpg',
  },
  {
    label: 'RT 001 — Unit 4 Rumah Biru Pastel',
    url: '/assets/aistudio/kontrakan_mandiri_satu_biru_2c4d1cfe.jpg',
  },
  {
    label: 'RT 001 — Unit 5 Rumah Depan Gang',
    url: '/assets/aistudio/kontrakan_jkt_rumah_depan_0016b454.jpg',
  },
  {
    label: 'RT 001 — Unit 6 Pagar Hijau Mint',
    url: '/assets/aistudio/kontrakan_mandiri_satu_pagar_675bdd61.jpg',
  },
];

export const UnitEditModal: React.FC<UnitEditModalProps> = ({
  isOpen,
  onClose,
  unit,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [location, setLocation] = useState<'RT 015' | 'RT 001' | 'RT 011'>('RT 015');
  const [floorType, setFloorType] = useState('Lantai Atas');
  const [price, setPrice] = useState(2000000);
  const [status, setStatus] = useState<'tersedia' | 'terisi'>('tersedia');
  const [tenantName, setTenantName] = useState('');
  const [tenantPhone, setTenantPhone] = useState('');
  const [dueDay, setDueDay] = useState(3);
  const [facilities, setFacilities] = useState('');
  const [image, setImage] = useState(IMAGE_OPTIONS[0].url);
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (unit) {
      setName(unit.name);
      setLocation(unit.location);
      setFloorType(unit.floor_type);
      setPrice(unit.price);
      setStatus(unit.status);
      setTenantName(unit.tenant_name || '');
      setTenantPhone(unit.tenant_phone || '');
      setDueDay(unit.due_day || 3);
      setFacilities(unit.facilities);
      setImage(unit.image);
      setDescription(unit.description);
    } else {
      setName('');
      setLocation('RT 015');
      setFloorType('Lantai Atas');
      setPrice(2000000);
      setStatus('tersedia');
      setTenantName('');
      setTenantPhone('');
      setDueDay(3);
      setFacilities('Kamar Tidur, Ruang Tamu, Kamar Mandi Dalam, Dapur, Parkir Motor');
      setImage(IMAGE_OPTIONS[0].url);
      setDescription('Unit kontrakan nyaman dan asri dengan ventilasi yang baik.');
    }
  }, [unit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name,
      location,
      floor_type: floorType,
      price: Number(price),
      status,
      tenant_name: status === 'terisi' ? tenantName : null,
      tenant_phone: status === 'terisi' ? tenantPhone : null,
      due_day: Number(dueDay),
      facilities,
      image,
      description,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="bg-white w-full max-w-3xl max-h-[92vh] rounded-3xl shadow-2xl overflow-hidden border border-pink-200 flex flex-col my-auto">
        <div className="bg-gradient-to-r from-amber-50 via-yellow-50 to-pink-50 px-6 py-4 border-b border-amber-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center font-bold">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-amber-950">
                {unit ? `Edit Unit: ${unit.name}` : 'Tambah Unit Kontrakan Baru'}
              </h3>
              <p className="text-xs text-amber-800">
                Pengaturan parameter unit untuk database Roomify
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-white rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Nama Unit Kontrakan *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Wilayah Lokasi *
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value as any)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              >
                <option value="RT 015">RT 015 (Tingkat 2 Lantai)</option>
                <option value="RT 001">RT 001 (Fasad Mandiri Asri)</option>
                <option value="RT 011">RT 011 (Deret 3 Pintu)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Tipe Lantai
              </label>
              <select
                value={floorType}
                onChange={(e) => setFloorType(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              >
                <option value="Lantai Atas">Lantai Atas</option>
                <option value="Lantai Bawah">Lantai Bawah</option>
                <option value="1 Lantai">1 Lantai (Mandiri / Deret)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Biaya Sewa / Bulan (Rp) *
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                required
                step={50000}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Jatuh Tempo (Tgl Tiap Bulan)
              </label>
              <input
                type="number"
                value={dueDay}
                onChange={(e) => setDueDay(Number(e.target.value))}
                min={1}
                max={28}
                required
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>
          </div>

          <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-amber-900 mb-1">
                Status Ketersediaan *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-amber-300 bg-white"
              >
                <option value="tersedia">🟢 Tersedia (Kosong)</option>
                <option value="terisi">🔴 Terisi (Ada Penghuni)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-amber-900 mb-1">
                Nama Penghuni
              </label>
              <input
                type="text"
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
                placeholder="Nama penyewa"
                disabled={status !== 'terisi'}
                className="w-full px-3 py-2 text-xs rounded-xl border border-amber-300 bg-white disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-amber-900 mb-1">
                No. WA Penghuni
              </label>
              <input
                type="text"
                value={tenantPhone}
                onChange={(e) => setTenantPhone(e.target.value)}
                placeholder="0813xxxxxxxx"
                disabled={status !== 'terisi'}
                className="w-full px-3 py-2 text-xs rounded-xl border border-amber-300 bg-white disabled:bg-gray-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-pink-600" /> Foto Fasad Kontrakan Asli *
            </label>
            <select
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
            >
              {IMAGE_OPTIONS.map((opt) => (
                <option key={opt.url} value={opt.url}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Fasilitas (Pisahkan dengan koma)
            </label>
            <textarea
              value={facilities}
              onChange={(e) => setFacilities(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Deskripsi Singkat
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 bg-amber-400 hover:bg-amber-500 text-amber-950 px-5 py-2 rounded-xl text-xs font-bold transition shadow-sm hover:shadow cursor-pointer"
            >
              <Save className="w-4 h-4" /> Simpan Data Unit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
