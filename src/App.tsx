import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import {
  INITIAL_UNITS,
  INITIAL_PAYMENTS,
  INITIAL_REPORTS,
  INITIAL_INQUIRIES,
  INITIAL_USERS,
  OWNER_INFO,
} from './data/initialData';
import { Unit, Payment, Report, Inquiry, User } from './types';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { formatPeriodId, formatRupiah, getCurrentPeriod } from './lib/period';
import { Sidebar } from './components/Sidebar';
import {
  MessageCircle,
  Search,
  Bell,
  Sparkles,
  Menu,
  AlertTriangle,
} from 'lucide-react';

const LoginModal = lazy(() =>
  import('./components/LoginModal').then((m) => ({ default: m.LoginModal }))
);
const UnitDetailModal = lazy(() =>
  import('./components/UnitDetailModal').then((m) => ({ default: m.UnitDetailModal }))
);
const UnitEditModal = lazy(() =>
  import('./components/UnitEditModal').then((m) => ({ default: m.UnitEditModal }))
);
const TenantPaymentView = lazy(() =>
  import('./components/TenantPaymentView').then((m) => ({ default: m.TenantPaymentView }))
);
const TenantReportView = lazy(() =>
  import('./components/TenantReportView').then((m) => ({ default: m.TenantReportView }))
);
const ContactView = lazy(() =>
  import('./components/ContactView').then((m) => ({ default: m.ContactView }))
);
const OwnerDashboard = lazy(() =>
  import('./components/OwnerDashboard').then((m) => ({ default: m.OwnerDashboard }))
);

async function attachProofSignedUrls(rows: Payment[]): Promise<Payment[]> {
  if (!supabase || rows.length === 0) return rows;

  const paths = Array.from(
    new Set(rows.map((p) => p.proof_image_path).filter((p): p is string => Boolean(p)))
  );
  if (paths.length === 0) return rows;

  const { data, error } = await supabase.storage
    .from('payment-proofs')
    .createSignedUrls(paths, 3600);

  if (error || !data) return rows;

  const urlMap = new Map<string, string>();
  for (const item of data) {
    if (item.path && item.signedUrl) {
      urlMap.set(item.path, item.signedUrl);
    }
  }

  return rows.map((row) =>
    row.proof_image_path
      ? { ...row, proof_image_url: urlMap.get(row.proof_image_path) || null }
      : row
  );
}

export default function App() {
  const currentPeriod = getCurrentPeriod();
  const currentPeriodLabel = formatPeriodId(currentPeriod);

  // Main Data States
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>('beranda');
  const [units, setUnits] = useState<Unit[]>(isSupabaseConfigured ? [] : INITIAL_UNITS);
  const [payments, setPayments] = useState<Payment[]>(
    isSupabaseConfigured ? [] : INITIAL_PAYMENTS
  );
  const [reports, setReports] = useState<Report[]>(isSupabaseConfigured ? [] : INITIAL_REPORTS);
  const [inquiries, setInquiries] = useState<Inquiry[]>(
    isSupabaseConfigured ? [] : INITIAL_INQUIRIES
  );
  const [users, setUsers] = useState<User[]>(isSupabaseConfigured ? [] : INITIAL_USERS);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(isSupabaseConfigured);
  const [actionError, setActionError] = useState<string | null>(null);

  // Mobile drawer state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Modals
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [selectedUnitForDetail, setSelectedUnitForDetail] = useState<Unit | null>(null);
  const [isUnitEditModalOpen, setIsUnitEditModalOpen] = useState(false);
  const [unitToEdit, setUnitToEdit] = useState<Unit | null>(null);

  // Filters for Kontrakan Tab
  const [kontrakanFilter, setKontrakanFilter] = useState<string>('semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const loadUnits = useCallback(async () => {
    if (!supabase) return [] as Unit[];
    const { data, error } = await supabase
      .from('units')
      .select('*')
      .order('id', { ascending: true });
    if (error) {
      setActionError(`Gagal memuat daftar unit: ${error.message}`);
      return [] as Unit[];
    }
    const loaded = (data || []) as Unit[];
    setUnits(loaded);
    return loaded;
  }, []);

  const loadPrivateData = useCallback(
    async (profile: User, unitsList: Unit[]) => {
      if (!supabase) return;

      // Auto-create active-period bill for tenant if missing
      if (profile.role === 'tenant' && profile.unit_id) {
        const { data: existingBill } = await supabase
          .from('payments')
          .select('id')
          .eq('unit_id', profile.unit_id)
          .eq('period', currentPeriod)
          .maybeSingle();

        if (!existingBill) {
          const matchedUnit = unitsList.find((u) => u.id === profile.unit_id);
          if (matchedUnit) {
            await supabase.from('payments').insert({
              unit_id: matchedUnit.id,
              user_id: profile.id,
              period: currentPeriod,
              amount: matchedUnit.price,
              status: 'belum_bayar',
            });
          }
        }
      }

      const [paymentsRes, reportsRes] = await Promise.all([
        supabase.from('payments').select('*').order('period', { ascending: false }),
        supabase.from('reports').select('*').order('created_at', { ascending: false }),
      ]);

      if (paymentsRes.data) {
        const withUrls = await attachProofSignedUrls(paymentsRes.data as Payment[]);
        setPayments(withUrls);
      }
      if (reportsRes.data) {
        setReports(reportsRes.data as Report[]);
      }

      if (profile.role === 'owner') {
        const { data: inqData } = await supabase
          .from('inquiries')
          .select('*')
          .order('created_at', { ascending: false });
        if (inqData) {
          setInquiries(inqData as Inquiry[]);
        }
      } else {
        setInquiries([]);
      }
    },
    [currentPeriod]
  );

  // Initial load & Supabase auth listener
  useEffect(() => {
    const client = supabase;
    if (!isSupabaseConfigured || !client) return;

    let mounted = true;

    const bootstrap = async () => {
      setIsLoadingData(true);
      try {
        const loadedUnits = await loadUnits();

        const {
          data: { session },
        } = await client.auth.getSession();

        if (session?.user && mounted) {
          const { data: profile } = await client
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();

          if (profile && mounted) {
            const typedProfile = profile as User;
            setCurrentUser(typedProfile);
            await loadPrivateData(typedProfile, loadedUnits);
          }
        }
      } catch (err) {
        if (mounted) {
          setActionError(err instanceof Error ? err.message : 'Gagal memuat data awal.');
        }
      } finally {
        if (mounted) setIsLoadingData(false);
      }
    };

    bootstrap();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setPayments([]);
        setReports([]);
        setInquiries([]);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadUnits, loadPrivateData]);

  const handleLoginSuccess = async (user: User) => {
    setCurrentUser(user);
    setActionError(null);
    if (isSupabaseConfigured && supabase) {
      const loadedUnits = units.length > 0 ? units : await loadUnits();
      await loadPrivateData(user, loadedUnits);
    }
    if (user.role === 'owner') {
      setActiveTab('dashboard');
    } else {
      setActiveTab('pembayaran');
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    setActiveTab('beranda');
  };

  // Actions
  const handleMarkPaid = async (paymentId: number) => {
    setActionError(null);
    const nowIso = new Date().toISOString();
    const todayDate = nowIso.split('T')[0];

    if (isSupabaseConfigured && supabase) {
      const target = payments.find((p) => p.id === paymentId);
      const { data, error } = await supabase
        .from('payments')
        .update({
          status: 'lunas',
          verified_at: nowIso,
          payment_date: target?.payment_date || todayDate,
        })
        .eq('id', paymentId)
        .select()
        .single();

      if (error || !data) {
        setActionError(`Gagal menandai lunas: ${error?.message || 'Unknown error'}`);
        return;
      }

      const [withUrl] = await attachProofSignedUrls([data as Payment]);
      setPayments((prev) => prev.map((p) => (p.id === paymentId ? withUrl : p)));
      return;
    }

    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status: 'lunas',
              verified_at: nowIso,
              payment_date: p.payment_date || todayDate,
            }
          : p
      )
    );
  };

  const handleConfirmTransfer = async (
    paymentId: number,
    note: string,
    proofFile?: File | null
  ) => {
    setActionError(null);
    const todayDate = new Date().toISOString().split('T')[0];

    if (isSupabaseConfigured && supabase && currentUser) {
      let proofImagePath: string | null = null;

      if (proofFile) {
        const ext = proofFile.name.split('.').pop()?.toLowerCase() || 'jpg';
        const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg';
        const filePath = `${currentUser.id}/bukti_${paymentId}_${Date.now()}.${safeExt}`;

        const { error: uploadError } = await supabase.storage
          .from('payment-proofs')
          .upload(filePath, proofFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Gagal mengunggah bukti transfer: ${uploadError.message}`);
        }
        proofImagePath = filePath;
      }

      const { data, error } = await supabase
        .from('payments')
        .update({
          status: 'menunggu_verifikasi',
          proof_note: note,
          payment_date: todayDate,
          user_id: currentUser.id,
          ...(proofImagePath ? { proof_image_path: proofImagePath } : {}),
        })
        .eq('id', paymentId)
        .select()
        .single();

      if (error || !data) {
        throw new Error(error?.message || 'Gagal memperbarui status pembayaran.');
      }

      const [withUrl] = await attachProofSignedUrls([data as Payment]);
      setPayments((prev) => prev.map((p) => (p.id === paymentId ? withUrl : p)));
      return;
    }

    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status: 'menunggu_verifikasi',
              proof_note: note,
              payment_date: todayDate,
            }
          : p
      )
    );
  };

  const handleUpdateReportStatus = async (
    reportId: number,
    status: 'Menunggu' | 'Sedang Diproses' | 'Selesai',
    note?: string
  ) => {
    setActionError(null);
    if (isSupabaseConfigured && supabase) {
      const updatePayload: { status: string; admin_note?: string | null } = { status };
      if (note !== undefined) updatePayload.admin_note = note;

      const { data, error } = await supabase
        .from('reports')
        .update(updatePayload)
        .eq('id', reportId)
        .select()
        .single();

      if (error || !data) {
        setActionError(`Gagal memperbarui laporan: ${error?.message || 'Unknown error'}`);
        return;
      }

      setReports((prev) => prev.map((r) => (r.id === reportId ? (data as Report) : r)));
      return;
    }

    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? { ...r, status, admin_note: note !== undefined ? note : r.admin_note }
          : r
      )
    );
  };

  const handleSendReport = async (newReportData: Omit<Report, 'id' | 'created_at' | 'status'>) => {
    setActionError(null);
    if (isSupabaseConfigured && supabase && currentUser) {
      const { data, error } = await supabase
        .from('reports')
        .insert({
          ...newReportData,
          user_id: currentUser.id,
          unit_id: currentUser.unit_id,
          status: 'Menunggu',
          admin_note: null,
        })
        .select()
        .single();

      if (error || !data) {
        setActionError(`Gagal mengirim laporan: ${error?.message || 'Unknown error'}`);
        return;
      }

      setReports((prev) => [data as Report, ...prev]);
      return;
    }

    const newReport: Report = {
      ...newReportData,
      id: Date.now(),
      status: 'Menunggu',
      created_at: new Date().toISOString(),
      admin_note: null,
    };
    setReports((prev) => [newReport, ...prev]);
  };

  const handleSendInquiry = async (newInqData: Omit<Inquiry, 'id' | 'created_at' | 'status'>) => {
    setActionError(null);
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('inquiries').insert({
        name: newInqData.name,
        phone: newInqData.phone,
        email: newInqData.email || null,
        unit_interest: newInqData.unit_interest,
        message: newInqData.message,
        status: 'belum_dibalas',
      });

      if (error) {
        setActionError(`Gagal mengirim pertanyaan: ${error.message}`);
        return;
      }
      if (currentUser?.role === 'owner') {
        const { data: inqData } = await supabase
          .from('inquiries')
          .select('*')
          .order('created_at', { ascending: false });
        if (inqData) setInquiries(inqData as Inquiry[]);
      }
      return;
    }

    const newInq: Inquiry = {
      ...newInqData,
      id: Date.now(),
      status: 'belum_dibalas',
      created_at: new Date().toISOString(),
    };
    setInquiries((prev) => [newInq, ...prev]);
  };

  const handleMarkInquiryReplied = async (inquiryId: number) => {
    setActionError(null);
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('inquiries')
        .update({ status: 'sudah_dibalas' })
        .eq('id', inquiryId)
        .select()
        .single();

      if (error || !data) {
        setActionError(`Gagal memperbarui status pesan: ${error?.message || 'Unknown error'}`);
        return;
      }

      setInquiries((prev) => prev.map((i) => (i.id === inquiryId ? (data as Inquiry) : i)));
      return;
    }

    setInquiries((prev) =>
      prev.map((i) => (i.id === inquiryId ? { ...i, status: 'sudah_dibalas' } : i))
    );
  };

  const handleSaveUnit = async (unitData: Partial<Unit>) => {
    setActionError(null);
    if (isSupabaseConfigured && supabase) {
      if (unitToEdit) {
        const { data, error } = await supabase
          .from('units')
          .update(unitData)
          .eq('id', unitToEdit.id)
          .select()
          .single();

        if (error || !data) {
          setActionError(`Gagal menyimpan perubahan unit: ${error?.message || 'Unknown error'}`);
          return;
        }
        setUnits((prev) => prev.map((u) => (u.id === unitToEdit.id ? (data as Unit) : u)));
      } else {
        const { data, error } = await supabase
          .from('units')
          .insert(unitData)
          .select()
          .single();

        if (error || !data) {
          setActionError(`Gagal menambah unit baru: ${error?.message || 'Unknown error'}`);
          return;
        }
        setUnits((prev) => [...prev, data as Unit]);
      }
      return;
    }

    if (unitToEdit) {
      setUnits((prev) =>
        prev.map((u) => (u.id === unitToEdit.id ? ({ ...u, ...unitData } as Unit) : u))
      );
    } else {
      const newUnit: Unit = {
        ...(unitData as Unit),
        id: Date.now(),
      };
      setUnits((prev) => [...prev, newUnit]);
    }
  };

  const handleDeleteUnit = async (unitId: number) => {
    setActionError(null);
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('units').delete().eq('id', unitId);
      if (error) {
        setActionError(`Gagal menghapus unit: ${error.message}`);
        return;
      }
    }
    setUnits((prev) => prev.filter((u) => u.id !== unitId));
  };

  const handleCreateTenantAccount = async (tenantData: {
    name: string;
    email: string;
    pass: string;
    phone: string;
    unit_id: number;
  }): Promise<{ ok: boolean; error?: string }> => {
    if (isSupabaseConfigured && supabase) {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        return { ok: false, error: 'Sesi login Anda berakhir. Silakan masuk ulang.' };
      }

      const response = await fetch('/api/create-tenant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          name: tenantData.name,
          email: tenantData.email,
          password: tenantData.pass,
          phone: tenantData.phone,
          unit_id: tenantData.unit_id,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        return {
          ok: false,
          error: payload?.error || `Gagal membuat akun (${response.status}).`,
        };
      }

      if (payload.unit) {
        setUnits((prev) =>
          prev.map((u) => (u.id === payload.unit.id ? (payload.unit as Unit) : u))
        );
      }
      if (payload.payment) {
        setPayments((prev) => {
          const exists = prev.some((p) => p.id === payload.payment.id);
          return exists
            ? prev.map((p) => (p.id === payload.payment.id ? (payload.payment as Payment) : p))
            : [payload.payment as Payment, ...prev];
        });
      }
      return { ok: true };
    }

    // Local demo fallback
    const newUser: User = {
      id: String(Date.now()),
      name: tenantData.name,
      email: tenantData.email,
      role: 'tenant',
      phone: tenantData.phone,
      unit_id: tenantData.unit_id,
    };
    setUsers((prev) => [...prev, newUser]);
    setUnits((prev) =>
      prev.map((u) =>
        u.id === tenantData.unit_id
          ? {
              ...u,
              status: 'terisi',
              tenant_name: tenantData.name,
              tenant_phone: tenantData.phone,
            }
          : u
      )
    );
    return { ok: true };
  };

  // Filtered units list
  const filteredUnits = units.filter((u) => {
    if (kontrakanFilter === 'tersedia' && u.status !== 'tersedia') return false;
    if (kontrakanFilter === 'terisi' && u.status !== 'terisi') return false;
    if (kontrakanFilter === 'RT 015' && u.location !== 'RT 015') return false;
    if (kontrakanFilter === 'RT 001' && u.location !== 'RT 001') return false;
    if (kontrakanFilter === 'RT 011' && u.location !== 'RT 011') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = u.name.toLowerCase().includes(q);
      const matchLoc = u.location.toLowerCase().includes(q);
      const matchFac = u.facilities.toLowerCase().includes(q);
      const matchDesc = u.description.toLowerCase().includes(q);
      return matchName || matchLoc || matchFac || matchDesc;
    }
    return true;
  });

  const totalUnitsCount = units.length;
  const occupiedCount = units.filter((u) => u.status === 'terisi').length;
  const availableCount = units.filter((u) => u.status === 'tersedia').length;
  const rt015Count = units.filter((u) => u.location === 'RT 015').length;
  const rt001Count = units.filter((u) => u.location === 'RT 001').length;
  const rt011Count = units.filter((u) => u.location === 'RT 011').length;

  const tenantUnit = units.find((u) => u.id === currentUser?.unit_id);
  const tenantActivePayment = payments.find(
    (p) => p.period === currentPeriod && p.unit_id === currentUser?.unit_id
  );

  return (
    <div className="min-h-dvh-safe bg-[#FFFAFC] text-gray-800 flex flex-col lg:flex-row">
      {/* SIDEBAR ON THE LEFT */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* MOBILE TOPBAR */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-pink-100 px-3 sm:px-4 pt-[env(safe-area-inset-top)] min-h-[56px] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Buka menu navigasi"
          aria-expanded={isMobileMenuOpen}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-700 hover:bg-pink-50 rounded-xl cursor-pointer shrink-0"
        >
          <Menu className="w-6 h-6" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('beranda')}
          className="flex items-center gap-1.5 min-h-[44px] min-w-0 cursor-pointer"
        >
          <span className="text-lg shrink-0">🏡</span>
          <span className="font-extrabold text-gray-900 text-sm truncate">Roomify</span>
          <span className="hidden xs:inline-block text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full shrink-0">
            Herachan
          </span>
        </button>

        <div className="shrink-0">
          {currentUser ? (
            <span className="inline-flex items-center min-h-[36px] text-xs font-bold text-pink-700 bg-pink-50 px-2.5 py-1 rounded-full border border-pink-200">
              {currentUser.role === 'owner' ? '👑 Pemilik' : '👤 Penyewa'}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(true)}
              className="min-h-[44px] text-xs font-bold text-white bg-pink-600 hover:bg-pink-700 px-4 py-2 rounded-xl shadow-xs cursor-pointer"
            >
              Masuk
            </button>
          )}
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-dvh-safe min-w-0">
        <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-6">
          {!isSupabaseConfigured && (
            <div className="mb-4 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start sm:items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
              <span className="min-w-0 break-words">
                <strong>Mode Preview Lokal:</strong> Variabel{' '}
                <code className="bg-white px-1 py-0.5 rounded">VITE_SUPABASE_URL</code> dan{' '}
                <code className="bg-white px-1 py-0.5 rounded">VITE_SUPABASE_ANON_KEY</code> belum diatur, sehingga data berjalan di memori browser sementara.
              </span>
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-2"
            >
              <span className="min-w-0 break-words">❌ {actionError}</span>
              <button
                type="button"
                onClick={() => setActionError(null)}
                className="min-h-[44px] px-2 text-rose-700 font-bold underline cursor-pointer shrink-0"
              >
                Tutup
              </button>
            </div>
          )}

          {/* PRIVATE DUE DATE REMINDER BANNER */}
          {currentUser?.role === 'tenant' &&
            tenantActivePayment &&
            tenantActivePayment.status !== 'lunas' && (
              <div className="mb-6 p-4 rounded-2xl bg-pink-50 border border-pink-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-800 flex items-center justify-center font-bold text-xl shrink-0">
                    <Bell className="w-5 h-5 text-pink-700 animate-bounce" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-black uppercase tracking-wider text-pink-900 flex flex-wrap items-center gap-2">
                      <span>Pengingat Tagihan Sewa Kontrakan</span>
                      <span className="bg-amber-200 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Jatuh Tempo Tgl {tenantUnit?.due_day || 3}
                      </span>
                    </h4>
                    <p className="text-xs text-amber-900 mt-0.5 break-words">
                      Halo <strong>{currentUser.name}</strong>, tagihan sewa unit{' '}
                      <strong>{tenantUnit?.name}</strong> periode <strong>{currentPeriodLabel}</strong> sebesar{' '}
                      <strong>{formatRupiah(tenantActivePayment.amount)}</strong> belum lunas.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('pembayaran')}
                  className="w-full sm:w-auto min-h-[44px] bg-amber-400 hover:bg-amber-500 text-pink-900 px-4 py-2 rounded-xl text-xs font-extrabold shadow-sm transition cursor-pointer shrink-0"
                >
                  💳 Bayar / Konfirmasi Transfer &rarr;
                </button>
              </div>
            )}

          {isLoadingData ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-pink-100 text-sm font-semibold text-gray-500">
              Memuat data Roomify dari Supabase...
            </div>
          ) : (
            <Suspense
              fallback={
                <div className="p-10 text-center bg-white rounded-3xl border border-pink-100 text-xs font-semibold text-gray-500">
                  Memuat tampilan...
                </div>
              }
            >
              {/* ===================== TAB 1: BERANDA ===================== */}
              {activeTab === 'beranda' && (
                <div className="space-y-6 sm:space-y-8 animate-fade-in">
                  {/* HERO BANNER */}
                  <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#FFF1F5] via-[#FFF8E7] to-[#FEF9C3] p-5 sm:p-8 lg:p-10 border border-pink-200 shadow-sm">
                    <div className="max-w-2xl space-y-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-pink-700 bg-pink-100/90 px-3 py-1 rounded-full border border-pink-200">
                        <Sparkles className="w-3.5 h-3.5 text-pink-600 shrink-0" /> Roomify &bull; Kontrakan Herachan
                      </span>
                      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 tracking-tight leading-tight">
                        Hunian Kontrakan Nyaman &amp; Asri Bersama Herachan
                      </h1>
                      <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                        Mengelola {totalUnitsCount} unit kontrakan strategis di 3 kawasan terpadu: RT 015 (tingkat 2 lantai), RT 001 (fasad mandiri asri), dan RT 011 (deret 3 pintu). Dikelola secara profesional, bersih, dan penuh kekeluargaan oleh Herachan.
                      </p>

                      <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setActiveTab('kontrakan')}
                          className="min-h-[44px] bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition hover:scale-[1.02] cursor-pointer text-center"
                        >
                          🏠 Jelajahi {totalUnitsCount} Unit Kontrakan
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('kontak')}
                          className="min-h-[44px] bg-amber-300 hover:bg-amber-400 text-pink-950 px-5 py-2.5 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer text-center"
                        >
                          💬 Hubungi Pemilik (WA)
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* STAT CARDS */}
                  <section aria-label="Ringkasan statistik unit" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-pink-100 shadow-xs flex items-center gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center text-lg sm:text-xl shrink-0">
                        🏢
                      </div>
                      <div className="min-w-0">
                        <div className="text-lg sm:text-2xl font-black text-gray-900">{totalUnitsCount} Unit</div>
                        <div className="text-[11px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">
                          Total Kontrakan
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-pink-100 shadow-xs flex items-center gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center text-lg sm:text-xl shrink-0">
                        🔑
                      </div>
                      <div className="min-w-0">
                        <div className="text-lg sm:text-2xl font-black text-rose-700">{occupiedCount} Unit</div>
                        <div className="text-[11px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">
                          Sedang Terisi
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-pink-100 shadow-xs flex items-center gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-lg sm:text-xl shrink-0">
                        ✨
                      </div>
                      <div className="min-w-0">
                        <div className="text-lg sm:text-2xl font-black text-emerald-700">{availableCount} Unit</div>
                        <div className="text-[11px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">
                          Siap Dihuni
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-pink-100 shadow-xs flex items-center gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-amber-100 text-pink-700 flex items-center justify-center text-lg sm:text-xl shrink-0">
                        📍
                      </div>
                      <div className="min-w-0">
                        <div className="text-lg sm:text-2xl font-black text-amber-900">3 RT</div>
                        <div className="text-[11px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider truncate">
                          RT 015, 001, 011
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* UNIT TERSEDIA SECTION */}
                  <section>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <div>
                        <h2 className="text-lg font-extrabold text-gray-900">Unit Tersedia Bulan Ini</h2>
                        <p className="text-xs text-gray-600">
                          Pilihan {availableCount} unit kosong siap langsung ditempati
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setKontrakanFilter('tersedia');
                          setActiveTab('kontrakan');
                        }}
                        className="min-h-[44px] px-2 inline-flex items-center text-xs font-bold text-pink-700 hover:text-pink-800 cursor-pointer"
                      >
                        Lihat Semua &rarr;
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {units
                        .filter((u) => u.status === 'tersedia')
                        .slice(0, 4)
                        .map((unit) => (
                          <article
                            key={unit.id}
                            onClick={() => setSelectedUnitForDetail(unit)}
                            className="bg-white rounded-2xl border border-pink-100 shadow-xs hover:shadow-md transition transform hover:-translate-y-1 overflow-hidden cursor-pointer flex flex-col justify-between"
                          >
                            <div>
                              <div className="relative h-44 overflow-hidden bg-gray-100">
                                <img
                                  src={unit.image}
                                  alt={unit.name}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                      '/assets/aistudio/kontrakan_tingkat_3atas_3bawah_99fba7cc.jpg';
                                  }}
                                />
                                <span className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-[10px] font-bold text-gray-800">
                                  📍 {unit.location}
                                </span>
                                <span className="absolute top-2.5 right-2.5 bg-emerald-600 text-white px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase">
                                  Tersedia
                                </span>
                              </div>

                              <div className="p-3.5 space-y-1.5">
                                <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{unit.name}</h4>
                                <div className="text-base font-black text-rose-700">
                                  {formatRupiah(unit.price)}{' '}
                                  <span className="text-[11px] font-normal text-gray-500">/ bln</span>
                                </div>
                                <p className="text-xs text-gray-600 line-clamp-2">{unit.description}</p>
                              </div>
                            </div>

                            <div className="p-3 pt-0 flex gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedUnitForDetail(unit);
                                }}
                                className="flex-1 min-h-[44px] bg-pink-50 hover:bg-pink-100 text-pink-700 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
                              >
                                Detail
                              </button>
                              <a
                                href={`https://wa.me/62${OWNER_INFO.phoneRaw.replace(/^0/, '')}?text=${encodeURIComponent(
                                  `Halo Herachan, saya tertarik survei unit ${unit.name}...`
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="flex-1 min-h-[44px] bg-[#16A34A] hover:bg-[#15803D] text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1"
                              >
                                <MessageCircle className="w-3.5 h-3.5" /> WA
                              </a>
                            </div>
                          </article>
                        ))}
                    </div>
                  </section>

                  {/* 3 KAWASAN KONTRAKAN HERACHAN */}
                  <section className="bg-white rounded-3xl p-5 sm:p-8 border border-pink-100 shadow-xs space-y-4">
                    <h2 className="text-lg font-black text-gray-900">
                      Karakteristik 3 Kawasan Kontrakan Herachan
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-5 rounded-2xl bg-pink-50/60 border border-pink-200 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">🏢</span>
                          <h3 className="font-extrabold text-pink-900 text-sm">RT 015 ({rt015Count} Unit Tingkat)</h3>
                        </div>
                        <p className="text-xs text-gray-700 leading-relaxed">
                          Bangunan tingkat 2 lantai: 3 unit Lantai Atas (No. 1-3) berbalkon sejuk dan 3 unit Lantai Bawah (No. 1-3) dengan akses leluasa.
                        </p>
                      </div>

                      <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">🏡</span>
                          <h3 className="font-extrabold text-pink-900 text-sm">RT 001 ({rt001Count} Unit Mandiri)</h3>
                        </div>
                        <p className="text-xs text-gray-700 leading-relaxed">
                          Rumah 1 lantai mandiri bernuansa asri dan tenang. Setiap unit memiliki fasad unik masing-masing.
                        </p>
                      </div>

                      <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">🏘️</span>
                          <h3 className="font-extrabold text-emerald-950 text-sm">RT 011 ({rt011Count} Deret Pintu)</h3>
                        </div>
                        <p className="text-xs text-gray-700 leading-relaxed">
                          3 unit berderet rapi satu atap dengan kanopi biru cerah dan pintu kayu solid. Akses motor lancar dan lingkungan tenang.
                        </p>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {/* ===================== TAB 2: DAFTAR KONTRAKAN ===================== */}
              {activeTab === 'kontrakan' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <span className="text-xs font-bold text-pink-700 bg-pink-100 px-3 py-1 rounded-full border border-pink-200">
                      Daftar Lengkap
                    </span>
                    <h1 className="text-xl sm:text-2xl font-black text-gray-900 mt-2">
                      Daftar {totalUnitsCount} Unit Kontrakan Herachan
                    </h1>
                    <p className="text-xs text-gray-600 mt-0.5">
                      Filter unit berdasarkan status ketersediaan atau wilayah RT 015, RT 001, dan RT 011.
                    </p>
                  </div>

                  {/* SEARCH & FILTERS */}
                  <div className="space-y-3">
                    <div className="relative max-w-md">
                      <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        aria-label="Cari unit kontrakan"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari nama unit, lantai, fasilitas..."
                        className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-2xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-pink-300 shadow-xs"
                      />
                    </div>

                    <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-pink-100 shadow-xs">
                      {[
                        { id: 'semua', label: `Semua (${totalUnitsCount})` },
                        { id: 'tersedia', label: `🟢 Tersedia (${availableCount})` },
                        { id: 'terisi', label: `🔴 Terisi (${occupiedCount})` },
                        { id: 'RT 015', label: `🏢 RT 015 (${rt015Count})` },
                        { id: 'RT 001', label: `🏡 RT 001 (${rt001Count})` },
                        { id: 'RT 011', label: `🏘️ RT 011 (${rt011Count})` },
                      ].map((btn) => (
                        <button
                          key={btn.id}
                          type="button"
                          aria-pressed={kontrakanFilter === btn.id}
                          onClick={() => setKontrakanFilter(btn.id)}
                          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                            kontrakanFilter === btn.id
                              ? 'bg-pink-600 text-white shadow-xs'
                              : 'text-gray-700 hover:bg-pink-50'
                          }`}
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* UNIT GRID */}
                  {filteredUnits.length === 0 ? (
                    <div className="p-8 text-center bg-white rounded-3xl border border-pink-100 text-xs text-gray-500">
                      Tidak ada unit yang sesuai dengan pencarian Anda.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                      {filteredUnits.map((unit) => {
                        const facList = unit.facilities.split(',').map((f) => f.trim()).filter(Boolean);

                        return (
                          <article
                            key={unit.id}
                            onClick={() => setSelectedUnitForDetail(unit)}
                            className="bg-white rounded-3xl border border-pink-100 shadow-xs hover:shadow-lg transition transform hover:-translate-y-1 overflow-hidden cursor-pointer flex flex-col justify-between"
                          >
                            <div>
                              <div className="relative h-52 bg-gray-100 overflow-hidden">
                                <img
                                  src={unit.image}
                                  alt={unit.name}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                      '/assets/aistudio/kontrakan_tingkat_3atas_3bawah_99fba7cc.jpg';
                                  }}
                                />
                                <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs px-3 py-1 rounded-full text-xs font-bold text-gray-800 shadow-xs max-w-[60%] truncate">
                                  📍 {unit.location} ({unit.floor_type})
                                </span>
                                <span
                                  className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-black uppercase text-white shadow-xs ${
                                    unit.status === 'tersedia' ? 'bg-emerald-600' : 'bg-rose-600'
                                  }`}
                                >
                                  {unit.status === 'tersedia' ? 'Tersedia' : 'Terisi'}
                                </span>
                              </div>

                              <div className="p-4 sm:p-5 space-y-2">
                                <h3 className="text-base font-extrabold text-gray-900 leading-snug">
                                  {unit.name}
                                </h3>
                                <div className="text-xl font-black text-rose-700">
                                  {formatRupiah(unit.price)}{' '}
                                  <span className="text-xs font-medium text-gray-500">/ bulan</span>
                                </div>

                                <div className="flex flex-wrap gap-1 pt-1">
                                  {facList.slice(0, 3).map((f, i) => (
                                    <span
                                      key={i}
                                      className="text-[11px] font-semibold bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-full"
                                    >
                                      {f}
                                    </span>
                                  ))}
                                </div>

                                <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed pt-1">
                                  {unit.description}
                                </p>
                              </div>
                            </div>

                            <div className="p-4 sm:p-5 pt-0 flex gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedUnitForDetail(unit);
                                }}
                                className="flex-1 min-h-[44px] bg-pink-50 hover:bg-pink-100 text-pink-700 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
                              >
                                Detail Unit
                              </button>

                              {unit.status === 'tersedia' ? (
                                <a
                                  href={`https://wa.me/62${OWNER_INFO.phoneRaw.replace(/^0/, '')}?text=${encodeURIComponent(
                                    `Halo Herachan, saya tertarik sewa ${unit.name}...`
                                  )}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex-1 min-h-[44px] bg-[#16A34A] hover:bg-[#15803D] text-white py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" /> Tanya WA
                                </a>
                              ) : (
                                <a
                                  href={`https://wa.me/62${OWNER_INFO.phoneRaw.replace(/^0/, '')}?text=${encodeURIComponent(
                                    `Halo Herachan, saya ingin masuk waiting list untuk unit ${unit.name}...`
                                  )}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex-1 min-h-[44px] bg-amber-100 hover:bg-pink-100 text-pink-900 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                                >
                                  Daftar Tunggu
                                </a>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ===================== TAB 3: PEMBAYARAN ===================== */}
              {activeTab === 'pembayaran' && (
                <div className="animate-fade-in">
                  {currentUser?.role === 'tenant' ? (
                    <TenantPaymentView
                      currentUser={currentUser}
                      unit={tenantUnit}
                      payments={payments}
                      onConfirmTransfer={handleConfirmTransfer}
                    />
                  ) : currentUser?.role === 'owner' ? (
                    <OwnerDashboard
                      units={units}
                      payments={payments}
                      reports={reports}
                      inquiries={inquiries}
                      onMarkPaid={handleMarkPaid}
                      onUpdateReportStatus={handleUpdateReportStatus}
                      onMarkInquiryReplied={handleMarkInquiryReplied}
                      onOpenAddUnit={() => {
                        setUnitToEdit(null);
                        setIsUnitEditModalOpen(true);
                      }}
                      onOpenEditUnit={(u) => {
                        setUnitToEdit(u);
                        setIsUnitEditModalOpen(true);
                      }}
                      onDeleteUnit={handleDeleteUnit}
                      onCreateTenantAccount={handleCreateTenantAccount}
                    />
                  ) : (
                    <div className="p-6 sm:p-8 text-center bg-white rounded-3xl border border-pink-200 max-w-lg mx-auto space-y-3">
                      <span className="text-4xl">🔐</span>
                      <h3 className="text-lg font-bold text-gray-900">Silakan Masuk Terlebih Dahulu</h3>
                      <p className="text-xs text-gray-600">
                        Halaman pembayaran sewa khusus untuk penyewa terdaftar.
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsLoginModalOpen(true)}
                        className="min-h-[44px] bg-pink-600 hover:bg-pink-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        Masuk Akun
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ===================== TAB 4: LAPOR KERUSAKAN ===================== */}
              {activeTab === 'lapor' && (
                <div className="animate-fade-in">
                  {currentUser?.role === 'tenant' ? (
                    <TenantReportView
                      currentUser={currentUser}
                      unit={tenantUnit}
                      reports={reports}
                      onSubmitReport={handleSendReport}
                    />
                  ) : currentUser?.role === 'owner' ? (
                    <OwnerDashboard
                      units={units}
                      payments={payments}
                      reports={reports}
                      inquiries={inquiries}
                      onMarkPaid={handleMarkPaid}
                      onUpdateReportStatus={handleUpdateReportStatus}
                      onMarkInquiryReplied={handleMarkInquiryReplied}
                      onOpenAddUnit={() => {
                        setUnitToEdit(null);
                        setIsUnitEditModalOpen(true);
                      }}
                      onOpenEditUnit={(u) => {
                        setUnitToEdit(u);
                        setIsUnitEditModalOpen(true);
                      }}
                      onDeleteUnit={handleDeleteUnit}
                      onCreateTenantAccount={handleCreateTenantAccount}
                    />
                  ) : (
                    <div className="p-6 sm:p-8 text-center bg-white rounded-3xl border border-pink-200 max-w-lg mx-auto space-y-3">
                      <span className="text-4xl">🛠️</span>
                      <h3 className="text-lg font-bold text-gray-900">Layanan Khusus Penghuni</h3>
                      <p className="text-xs text-gray-600">
                        Silakan masuk sebagai penyewa untuk mengirimkan laporan kerusakan fasilitas.
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsLoginModalOpen(true)}
                        className="min-h-[44px] bg-pink-600 hover:bg-pink-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        Masuk Akun
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ===================== TAB 5: KONTAK PEMILIK ===================== */}
              {activeTab === 'kontak' && currentUser?.role !== 'owner' && (
                <div className="animate-fade-in">
                  <ContactView units={units} onSendInquiry={handleSendInquiry} />
                </div>
              )}

              {/* ===================== TAB 6: DASHBOARD PEMILIK ===================== */}
              {activeTab === 'dashboard' && (
                <div className="animate-fade-in">
                  {currentUser?.role === 'owner' ? (
                    <OwnerDashboard
                      units={units}
                      payments={payments}
                      reports={reports}
                      inquiries={inquiries}
                      onMarkPaid={handleMarkPaid}
                      onUpdateReportStatus={handleUpdateReportStatus}
                      onMarkInquiryReplied={handleMarkInquiryReplied}
                      onOpenAddUnit={() => {
                        setUnitToEdit(null);
                        setIsUnitEditModalOpen(true);
                      }}
                      onOpenEditUnit={(u) => {
                        setUnitToEdit(u);
                        setIsUnitEditModalOpen(true);
                      }}
                      onDeleteUnit={handleDeleteUnit}
                      onCreateTenantAccount={handleCreateTenantAccount}
                    />
                  ) : (
                    <div className="p-6 sm:p-8 text-center bg-white rounded-3xl border border-pink-200 max-w-lg mx-auto space-y-3">
                      <span className="text-4xl">👑</span>
                      <h3 className="text-lg font-bold text-gray-900">Akses Khusus Pemilik (Herachan)</h3>
                      <p className="text-xs text-gray-600">
                        Halaman ini memerlukan hak akses Pemilik Kontrakan Herachan.
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsLoginModalOpen(true)}
                        className="min-h-[44px] bg-amber-400 hover:bg-amber-500 text-pink-900 px-5 py-2.5 rounded-xl text-xs font-black cursor-pointer"
                      >
                        Masuk Akun Pemilik
                      </button>
                    </div>
                  )}
                </div>
              )}
            </Suspense>
          )}
        </main>

        {/* FOOTER */}
        <footer className="mt-auto bg-white border-t border-pink-100 py-5 sm:py-6 px-4 sm:px-6 lg:px-8 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3 text-xs text-gray-600 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2">
              <span>🏡</span>
              <span className="font-bold text-gray-800">Roomify — Kontrakan Herachan</span>
              <span>&bull; Herachan (WA {OWNER_INFO.phone})</span>
            </div>
            <div>
              <span>BCA: {OWNER_INFO.bankAccountDisplay} a.n {OWNER_INFO.bankAccountHolder}</span>
            </div>
          </div>
        </footer>
      </div>

      {/* MODALS (Lazy Loaded) */}
      <Suspense fallback={null}>
        {isLoginModalOpen && (
          <LoginModal
            isOpen={isLoginModalOpen}
            onClose={() => setIsLoginModalOpen(false)}
            onLoginSuccess={handleLoginSuccess}
            users={users}
          />
        )}

        {selectedUnitForDetail && (
          <UnitDetailModal
            unit={selectedUnitForDetail}
            onClose={() => setSelectedUnitForDetail(null)}
            currentUser={currentUser}
            onSendInquiry={handleSendInquiry}
            onEditUnit={(u) => {
              setUnitToEdit(u);
              setIsUnitEditModalOpen(true);
            }}
          />
        )}

        {isUnitEditModalOpen && (
          <UnitEditModal
            isOpen={isUnitEditModalOpen}
            onClose={() => setIsUnitEditModalOpen(false)}
            unit={unitToEdit}
            onSave={handleSaveUnit}
          />
        )}
      </Suspense>
    </div>
  );
}
