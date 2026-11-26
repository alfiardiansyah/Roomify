import React, { useState } from 'react';
import { X, LogIn, Lock, Mail, ShieldAlert, Sparkles } from 'lucide-react';
import { User } from '../types';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useModalA11y } from '../lib/useModalA11y';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  users: User[];
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  users,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useModalA11y(isOpen, onClose);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const trimmedEmail = email.trim().toLowerCase();

    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (signInError || !data.user) {
          setError(signInError?.message || 'Email atau kata sandi salah.');
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (profileError || !profile) {
          await supabase.auth.signOut();
          setError('Profil akun tidak ditemukan di tabel profiles. Hubungi pemilik kontrakan.');
          return;
        }

        onLoginSuccess(profile as User);
        setPassword('');
        onClose();
        return;
      }

      // Local demo fallback when Supabase env vars are not configured
      const user = users.find((u) => u.email.toLowerCase() === trimmedEmail);
      if (!user) {
        setError('Akun dengan email tersebut tidak ditemukan.');
        return;
      }

      if (user.role === 'owner' && (password === 'genieheracantik05' || password === 'pemilik123')) {
        onLoginSuccess(user);
        setPassword('');
        onClose();
      } else if (
        user.role === 'tenant' &&
        (password === 'budi123' ||
          password === 'siti123' ||
          password === (user as User & { password?: string }).password ||
          password.length >= 6)
      ) {
        onLoginSuccess(user);
        setPassword('');
        onClose();
      } else {
        setError('Kata sandi yang Anda masukkan salah.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat masuk.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden border border-pink-200 max-h-modal-safe flex flex-col pb-[env(safe-area-inset-bottom)]"
      >
        {/* HEADER */}
        <div className="bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 px-5 sm:px-6 py-4 sm:py-5 border-b border-pink-100 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center text-xl shadow-xs shrink-0">
              🔐
            </div>
            <div className="min-w-0">
              <h3 id="login-modal-title" className="text-lg font-extrabold text-gray-900 truncate">
                Masuk ke Roomify
              </h3>
              <p className="text-xs text-gray-600 truncate">Portal Kontrakan Herachan</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela masuk"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-white rounded-xl transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="p-5 sm:p-6 overflow-y-auto">
          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-bold text-gray-700 mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  required
                  className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-400 transition"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-bold text-gray-700 mb-1.5">
                Kata Sandi (Password)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-400 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[44px] bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-bold shadow-md transition hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              {isSubmitting ? 'Memverifikasi...' : 'Masuk Sekarang'}
            </button>
          </form>

          {/* INFORMASI KHUSUS TAMU */}
          <div className="mt-5 p-3.5 bg-pink-50/70 border border-pink-200 rounded-xl text-xs text-pink-900 leading-relaxed">
            <div className="font-bold flex items-center gap-1.5 mb-1 text-pink-800">
              <Sparkles className="w-3.5 h-3.5 text-pink-600 shrink-0" /> Tamu belum punya akun?
            </div>
            Sesuai kebijakan Roomify: <strong>Hanya Pemilik (Herachan) yang membuatkan akun penyewa</strong> saat mulai kontrak unit. Tamu dapat langsung melihat unit tanpa perlu login.
          </div>
        </div>
      </div>
    </div>
  );
};
