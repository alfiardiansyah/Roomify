export type UserRole = 'guest' | 'tenant' | 'owner';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'tenant';
  phone: string;
  unit_id: number | null;
}

export interface Unit {
  id: number;
  name: string;
  location: 'RT 015' | 'RT 001' | 'RT 011';
  floor_type: string;
  price: number;
  status: 'tersedia' | 'terisi';
  tenant_name?: string | null;
  tenant_phone?: string | null;
  due_day: number;
  facilities: string;
  image: string;
  description: string;
  electricity_type?: string;
  water_type?: string;
}

export interface Payment {
  id: number;
  unit_id: number;
  user_id?: string | null;
  period: string;
  amount: number;
  status: 'belum_bayar' | 'menunggu_verifikasi' | 'lunas';
  payment_date?: string | null;
  proof_note?: string | null;
  proof_image_path?: string | null;
  proof_image_url?: string | null;
  verified_at?: string | null;
}

export interface Report {
  id: number;
  user_id?: string | null;
  unit_id?: number | null;
  reporter_name: string;
  reporter_phone: string;
  unit_name: string;
  type: 'Air' | 'Listrik' | 'Kunci' | 'Lainnya';
  description: string;
  status: 'Menunggu' | 'Sedang Diproses' | 'Selesai';
  admin_note?: string | null;
  created_at: string;
}

export interface Inquiry {
  id: number;
  name: string;
  phone: string;
  email?: string | null;
  unit_interest: string;
  message: string;
  status: 'belum_dibalas' | 'sudah_dibalas';
  created_at: string;
}
