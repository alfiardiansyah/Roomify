import React from 'react';
import { User } from '../types';
import { useModalA11y } from '../lib/useModalA11y';
import {
  Home,
  Grid,
  CreditCard,
  Wrench,
  Phone,
  ShieldCheck,
  LogIn,
  LogOut,
  X,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenLogin,
  onLogout,
  isOpenMobile,
  onCloseMobile,
}) => {
  useModalA11y(isOpenMobile, onCloseMobile);

  const handleNavClick = (tab: string) => {
    setActiveTab(tab);
    onCloseMobile();
  };

  return (
    <>
      {/* MOBILE BACKDROP */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* SIDEBAR ASIDE */}
      <aside
        aria-label="Navigasi utama"
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 max-w-[85vw] lg:w-64 bg-white border-r border-pink-100 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] overflow-y-auto ${
          isOpenMobile ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* TOP BRAND SECTION */}
        <div>
          <div className="p-4 sm:p-5 border-b border-pink-100 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleNavClick('beranda')}
              className="flex items-center gap-3 cursor-pointer group text-left min-h-[44px]"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-200 to-pink-300 flex items-center justify-center text-xl shadow-xs group-hover:scale-105 transition-transform shrink-0">
                🏡
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xl font-extrabold tracking-tight text-gray-900 group-hover:text-pink-600 transition-colors">
                    Roomify
                  </span>
                </div>
                <div className="text-[10px] font-bold text-pink-800 bg-pink-50 px-2 py-0.5 rounded-full inline-block mt-0.5 border border-pink-200">
                  Kontrakan Herachan
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup menu navigasi"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-pink-50 rounded-xl lg:hidden cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* NAVIGATION LINKS */}
          <nav className="p-3 space-y-1.5" aria-label="Menu utama">
            <button
              type="button"
              onClick={() => handleNavClick('beranda')}
              aria-current={activeTab === 'beranda' ? 'page' : undefined}
              className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm lg:text-xs font-bold transition cursor-pointer text-left ${
                activeTab === 'beranda'
                  ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-xs'
                  : 'text-gray-700 hover:bg-pink-50/70 hover:text-gray-900'
              }`}
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>Beranda</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('kontrakan')}
              aria-current={activeTab === 'kontrakan' ? 'page' : undefined}
              className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm lg:text-xs font-bold transition cursor-pointer text-left ${
                activeTab === 'kontrakan'
                  ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-xs'
                  : 'text-gray-700 hover:bg-pink-50/70 hover:text-gray-900'
              }`}
            >
              <Grid className="w-4 h-4 shrink-0" />
              <span>Daftar Kontrakan</span>
            </button>

            {(currentUser?.role === 'tenant' || currentUser?.role === 'owner') && (
              <>
                <button
                  type="button"
                  onClick={() => handleNavClick('pembayaran')}
                  aria-current={activeTab === 'pembayaran' ? 'page' : undefined}
                  className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm lg:text-xs font-bold transition cursor-pointer text-left ${
                    activeTab === 'pembayaran'
                      ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-xs'
                      : 'text-gray-700 hover:bg-pink-50/70 hover:text-gray-900'
                  }`}
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span>Pembayaran</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('lapor')}
                  aria-current={activeTab === 'lapor' ? 'page' : undefined}
                  className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm lg:text-xs font-bold transition cursor-pointer text-left ${
                    activeTab === 'lapor'
                      ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-xs'
                      : 'text-gray-700 hover:bg-pink-50/70 hover:text-gray-900'
                  }`}
                >
                  <Wrench className="w-4 h-4 shrink-0" />
                  <span>Lapor Kerusakan</span>
                </button>
              </>
            )}

            {currentUser?.role !== 'owner' && (
              <button
                type="button"
                onClick={() => handleNavClick('kontak')}
                aria-current={activeTab === 'kontak' ? 'page' : undefined}
                className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm lg:text-xs font-bold transition cursor-pointer text-left ${
                  activeTab === 'kontak'
                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-xs'
                    : 'text-gray-700 hover:bg-pink-50/70 hover:text-gray-900'
                }`}
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>Kontak Pemilik</span>
              </button>
            )}

            {currentUser?.role === 'owner' && (
              <button
                type="button"
                onClick={() => handleNavClick('dashboard')}
                aria-current={activeTab === 'dashboard' ? 'page' : undefined}
                className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm lg:text-xs font-bold transition cursor-pointer text-left ${
                  activeTab === 'dashboard'
                    ? 'bg-pink-600 text-white font-black shadow-xs ring-2 ring-amber-300'
                    : 'bg-amber-100/70 text-amber-900 hover:bg-amber-200/80'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Dashboard Pemilik</span>
              </button>
            )}
          </nav>
        </div>

        {/* BOTTOM USER PROFILE OR LOGIN BUTTON */}
        <div className="p-4 border-t border-pink-100 bg-pink-50/30">
          {currentUser ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-pink-100 text-pink-700 font-bold flex items-center justify-center text-sm shadow-xs border border-pink-200 shrink-0">
                  {currentUser.role === 'owner' ? '👑' : '👤'}
                </div>
                <div className="min-w-0 overflow-hidden">
                  <div className="text-xs font-bold text-gray-900 truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[11px] font-semibold text-pink-700 capitalize">
                    {currentUser.role === 'owner' ? 'Pemilik Kontrakan' : 'Penyewa'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onCloseMobile();
                  onLogout();
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar Akun</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onOpenLogin();
              }}
              className="w-full min-h-[44px] bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white py-2.5 rounded-2xl text-xs font-bold shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk (Login)</span>
            </button>
          )}

          <div className="text-[11px] text-gray-500 text-center mt-2.5">
            15 Unit di RT 015, RT 001, RT 011
          </div>
        </div>
      </aside>
    </>
  );
};
