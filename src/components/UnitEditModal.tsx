import React, { useState, useEffect } from 'react';
import { Unit } from '../types';
import { useModalA11y } from '../lib/useModalA11y';
import { X, Save, Building, Image as ImageIcon } from 'lucide-react';

interface UnitEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  unit: Unit | null;
  onSave: (unitData: Partial<Unit>) => Promise<void> | void;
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

  useModalA11y(isOpen, onClose);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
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
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="unit-edit-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full sm:max-w-3xl max-h-modal-safe rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-pink-200 flex flex-col my-auto pb-[env(safe-area-inset-bottom)]"
      >
        <div className="bg-gradient-to-r from-amber-50 via-yellow-50 to-pink-50 px-5 sm:px-6 py-4 border-b border-amber-200 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center font-bold shrink-0">
              <Building className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 id="unit-edit-title" className="text-base font-extrabold text-amber-950 truncate">
                {unit ? `Edit Unit: ${unit.name}` : 'Tambah Unit Kontrakan Baru'}
              </h3>
              <p className="text-xs text-amber-800 truncate">
                Pengaturan parameter unit untuk database Roomify
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form unit"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-white rounded-xl transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="unit-edit-name" className="block text-xs font-bold text-gray-700 mb-1">
                Nama Unit Kontrakan *
              </label>
              <input
                id="unit-edit-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full min-h-[44px] px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>

            <div>
              <label htmlFor="unit-edit-location" className="block text-xs font-bold text-gray-700 mb-1">
                Wilayah Lokasi *
              </label>
              <select
                id="unit-edit-location"
                value={location}
                onChange={(e) => setLocation(e.target.value as 'RT 015' | 'RT 001' | 'RT 011')}
                className="w-full min-h-[44px] px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
              >
                <option value="RT 015">RT 015 (Tingkat 2 Lantai)</option>
                <option value="RT 001">RT 001 (Fasad Mandiri Asri)</option>
                <option value="RT 011">RT 011 (Deret 3 Pintu)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="unit-edit-floor" className="block text-xs font-bold text-gray-700 mb-1">
                Tipe Lantai
              </label>
              <select
                id="unit-edit-floor"
                value={floorType}
                onChange={(e) => setFloorType(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
              >
                <option value="Lantai Atas">Lantai Atas</option>
                <option value="Lantai Bawah">Lantai Bawah</option>
                <option value="1 Lantai">1 Lantai (Mandiri / Deret)</option>
              </select>
            </div>

            <div>
              <label htmlFor="unit-edit-price" className="block text-xs font-bold text-gray-700 mb-1">
                Biaya Sewa / Bulan (Rp) *
              </label>
              <input
                id="unit-edit-price"
                type="number"
                inputMode="numeric"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                required
                step={50000}
                className="w-full min-h-[44px] px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>

            <div>
              <label htmlFor="unit-edit-due" className="block text-xs font-bold text-gray-700 mb-1">
                Jatuh Tempo (Tgl Tiap Bulan)
              </label>
              <input
                id="unit-edit-due"
                type="number"
                inputMode="numeric"
                value={dueDay}
                onChange={(e) => setDueDay(Number(e.target.value))}
                min={1}
                max={28}
                required
                className="w-full min-h-[44px] px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>
          </div>

          <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="unit-edit-status" className="block text-xs font-bold text-amber-900 mb-1">
                Status Ketersediaan *
              </label>
              <select
                id="unit-edit-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'tersedia' | 'terisi')}
                className="w-full min-h-[44px] px-3 py-2 text-xs rounded-xl border border-amber-300 bg-white"
              >
                <option value="tersedia">🟢 Tersedia (Kosong)</option>
                <option value="terisi">🔴 Terisi (Ada Penghuni)</option>
              </select>
            </div>

            <div>
              <label htmlFor="unit-edit-tenant" className="block text-xs font-bold text-amber-900 mb-1">
                Nama Penghuni
              </label>
              <input
                id="unit-edit-tenant"
                type="text"
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
                placeholder="Nama penyewa"
                disabled={status !== 'terisi'}
                className="w-full min-h-[44px] px-3 py-2 text-xs rounded-xl border border-amber-300 bg-white disabled:bg-gray-100"
              />
            </div>

            <div>
              <label htmlFor="unit-edit-phone" className="block text-xs font-bold text-amber-900 mb-1">
                No. WA Penghuni
              </label>
              <input
                id="unit-edit-phone"
                type="tel"
                inputMode="tel"
                value={tenantPhone}
                onChange={(e) => setTenantPhone(e.target.value)}
                placeholder="0813xxxxxxxx"
                disabled={status !== 'terisi'}
                className="w-full min-h-[44px] px-3 py-2 text-xs rounded-xl border border-amber-300 bg-white disabled:bg-gray-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="unit-edit-image" className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-pink-600" /> Foto Fasad Kontrakan Asli *
            </label>
            <select
              id="unit-edit-image"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white"
            >
              {IMAGE_OPTIONS.map((opt) => (
                <option key={opt.url} value={opt.url}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="unit-edit-facilities" className="block text-xs font-bold text-gray-700 mb-1">
              Fasilitas (Pisahkan dengan koma)
            </label>
            <textarea
              id="unit-edit-facilities"
              value={facilities}
              onChange={(e) => setFacilities(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
          </div>

          <div>
            <label htmlFor="unit-edit-desc" className="block text-xs font-bold text-gray-700 mb-1">
              Deskripsi Singkat
            </label>
            <textarea
              id="unit-edit-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] flex items-center justify-center gap-1.5 bg-amber-400 hover:bg-amber-500 text-amber-950 px-5 py-2 rounded-xl text-xs font-bold transition shadow-sm hover:shadow cursor-pointer"
            >
              <Save className="w-4 h-4" /> Simpan Data Unit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
