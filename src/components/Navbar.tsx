import React, { useState } from 'react';
import { User } from '../types';
import { Home, Grid, CreditCard, Wrench, Phone, ShieldCheck, LogIn, LogOut, Code, Menu, X, Sparkles } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  onOpenCodeExplorer: () => void;
  onQuickRoleSwitch: (role: 'guest' | 'tenant' | 'owner') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenLogin,
  onLogout,
  onOpenCodeExplorer,
  onQuickRoleSwitch,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      {/* QUICK ROLE SIMULATION BAR AT TOP */}
      <div className="bg-pink-50 text-gray-800 text-xs py-1.5 px-4 border-b border-pink-200">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <span className="flex items-center gap-1 text-pink-700 font-bold">
              <Sparkles className="w-3.5 h-3.5 text-pink-600" /> Mode Simulasi Cepat:
            </span>
            <span className="text-gray-600 hidden sm:inline">Uji coba peran tanpa ketik password:</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onQuickRoleSwitch('guest')}
              className={`px-2.5 py-0.5 rounded-full font-bold transition text-[11px] cursor-pointer ${
                !currentUser
                  ? 'bg-pink-600 text-white shadow-xs'
                  : 'bg-white/80 hover:bg-white text-gray-700'
              }`}
            >
              👀 Tamu (Guest)
            </button>
            <button
              onClick={() => onQuickRoleSwitch('tenant')}
              className={`px-2.5 py-0.5 rounded-full font-bold transition text-[11px] cursor-pointer ${
                currentUser?.role === 'tenant'
                  ? 'bg-pink-600 text-white shadow-xs'
                  : 'bg-white/80 hover:bg-white text-gray-700'
              }`}
            >
              👤 Penyewa (Budi Santoso)
            </button>
            <button
              onClick={() => onQuickRoleSwitch('owner')}
              className={`px-2.5 py-0.5 rounded-full font-bold transition text-[11px] cursor-pointer ${
                currentUser?.role === 'owner'
                  ? 'bg-rose-700 text-white shadow-xs'
                  : 'bg-white/80 hover:bg-white text-gray-700'
              }`}
            >
              👑 Pemilik (Herachan)
            </button>
          </div>
        </div>
      </div>

      {/* MAIN NAVBAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-pink-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          {/* BRAND */}
          <div
            onClick={() => setActiveTab('beranda')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-300 via-rose-300 to-yellow-200 flex items-center justify-center text-xl shadow-sm group-hover:scale-105 transition-transform">
              🏡
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight text-gray-900 group-hover:text-pink-600 transition-colors">
                  Roomify
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-pink-100 text-pink-800 px-2 py-0.5 rounded-full border border-amber-200">
                  Kontrakan Herachan
                </span>
              </div>
              <p className="text-[11px] text-gray-500 font-medium">15 Unit di RT 015, RT 001 & RT 011</p>
            </div>
          </div>

          {/* DESKTOP NAV LINKS */}
          <nav className="hidden md:flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('beranda')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                activeTab === 'beranda'
                  ? 'bg-pink-100 text-pink-700 font-bold shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-pink-50/60'
              }`}
            >
              <Home className="w-4 h-4" />
              Beranda
            </button>

            <button
              onClick={() => setActiveTab('kontrakan')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                activeTab === 'kontrakan'
                  ? 'bg-pink-100 text-pink-700 font-bold shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-pink-50/60'
              }`}
            >
              <Grid className="w-4 h-4" />
              Kontrakan
            </button>

            {(currentUser?.role === 'tenant' || currentUser?.role === 'owner') && (
              <>
                <button
                  onClick={() => setActiveTab('pembayaran')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                    activeTab === 'pembayaran'
                      ? 'bg-pink-100 text-pink-700 font-bold shadow-xs'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-pink-50/60'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  Pembayaran
                </button>

                <button
                  onClick={() => setActiveTab('lapor')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                    activeTab === 'lapor'
                      ? 'bg-pink-100 text-pink-700 font-bold shadow-xs'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-pink-50/60'
                  }`}
                >
                  <Wrench className="w-4 h-4" />
                  Lapor Kerusakan
                </button>
              </>
            )}

            {currentUser?.role !== 'owner' && (
            <button
              onClick={() => setActiveTab('kontak')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                activeTab === 'kontak'
                  ? 'bg-pink-100 text-pink-700 font-bold shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-pink-50/60'
              }`}
            >
              <Phone className="w-4 h-4" />
              Kontak Pemilik
            </button>
            )}

            {currentUser?.role === 'owner' && (
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition cursor-pointer shadow-xs ${
                  activeTab === 'dashboard'
                    ? 'bg-pink-600 text-white font-extrabold ring-2 ring-amber-300'
                    : 'bg-pink-100 hover:bg-pink-200 text-pink-800'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-amber-800" />
                Dashboard Pemilik
              </button>
            )}
          </nav>

          {/* ACTION BUTTONS */}
          <div className="flex items-center gap-2">
            {/* BUTTON XAMPP SOURCE CODE EXPLORER */}
            <button
              onClick={onOpenCodeExplorer}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-500 hover:to-yellow-500 text-amber-950 px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs transition hover:scale-102 cursor-pointer border border-amber-300"
              title="Lihat seluruh file kode PHP Native dan unduh ZIP"
            >
              <Code className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PHP Source</span> Code
              <span className="bg-pink-800 text-white text-[9px] px-1.5 py-0.2 rounded-full font-mono">
                XAMPP
              </span>
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2">
                <div className="hidden lg:flex flex-col items-end text-right">
                  <span className="text-xs font-bold text-gray-900">{currentUser.name}</span>
                  <span className="text-[10px] font-semibold text-pink-700 capitalize">
                    {currentUser.role === 'owner' ? '👑 Pemilik Kontrakan' : '👤 Penyewa'}
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
                  title="Keluar Akun"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="flex items-center gap-1.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition hover:shadow-md cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Masuk</span>
              </button>
            )}

            {/* MOBILE MENU TOGGLE */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-700 hover:bg-pink-50 rounded-xl cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* MOBILE MENU DROPDOWN */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-pink-100 bg-white px-4 pt-2 pb-4 space-y-1 shadow-lg">
            <button
              onClick={() => {
                setActiveTab('beranda');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 hover:bg-pink-50"
            >
              🏠 Beranda
            </button>
            <button
              onClick={() => {
                setActiveTab('kontrakan');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 hover:bg-pink-50"
            >
              🏢 Daftar Kontrakan
            </button>

            {(currentUser?.role === 'tenant' || currentUser?.role === 'owner') && (
              <>
                <button
                  onClick={() => {
                    setActiveTab('pembayaran');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 hover:bg-pink-50"
                >
                  💳 Pembayaran Sewa
                </button>
                <button
                  onClick={() => {
                    setActiveTab('lapor');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 hover:bg-pink-50"
                >
                  🛠️ Lapor Kerusakan
                </button>
              </>
            )}

            <button
              onClick={() => {
                setActiveTab('kontak');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 hover:bg-pink-50"
            >
              📞 Kontak Pemilik (Herachan)
            </button>

            {currentUser?.role === 'owner' && (
              <button
                onClick={() => {
                  setActiveTab('dashboard');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-bold bg-pink-100 text-pink-800"
              >
                ⚙️ Dashboard Pemilik
              </button>
            )}
          </div>
        )}
      </header>
    </>
  );
};
