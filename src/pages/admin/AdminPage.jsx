import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Database,
  ExternalLink,
  Home,
  Images,
  Info,
  Loader2,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  RotateCcw,
  Save,
  Sparkles,
  X,
} from 'lucide-react';
import Button from '@/components/common/Button';
import { useSiteContent } from '@/context/ContentContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { isSupabaseConfigured, supabase } from '@/services/supabase';
import {
  checkGeminiStatus,
  GEMINI_QUOTA_EVENT,
  GEMINI_USAGE_EVENT,
} from '@/services/aiGenerate';
import AdminLogin from '@/pages/admin/AdminLogin';
import HomeEditor from '@/pages/admin/editors/HomeEditor';
import ProgramsEditor from '@/pages/admin/editors/ProgramsEditor';
import GalleryEditor from '@/pages/admin/editors/GalleryEditor';
import AboutEditor from '@/pages/admin/editors/AboutEditor';
import ContactEditor from '@/pages/admin/editors/ContactEditor';
import SupabaseGuidePanel from '@/pages/admin/editors/SupabaseGuidePanel';
import GeminiGuidePanel from '@/pages/admin/editors/GeminiGuidePanel';
import logoSaqu from '@/assets/images/logo-saqu.jpg';

const DEMO_SESSION_KEY = 'saqu_admin_demo_session';

const TABS = [
  { key: 'home', label: 'Beranda', path: '/', icon: Home },
  { key: 'programs', label: 'Program', path: '/program', icon: BookOpen },
  {
    key: 'gallery',
    label: 'Gallery & YouTube',
    path: '/gallery',
    icon: Images,
  },
  { key: 'about', label: 'Tentang', path: '/tentang', icon: Info },
  { key: 'contact', label: 'Kontak & Footer', path: '/kontak', icon: Phone },
  {
    key: 'supabase',
    label: 'Koneksi Supabase',
    path: null,
    icon: Database,
  },
  {
    key: 'gemini',
    label: 'Koneksi Gemini AI',
    path: null,
    icon: Sparkles,
  },
];

export default function AdminPage() {
  useDocumentTitle('Admin Dashboard');
  const { content, saveSection, resetSection } = useSiteContent();

  const [authChecked, setAuthChecked] = useState(!isSupabaseConfigured);
  const [user, setUser] = useState(() => {
    if (isSupabaseConfigured || typeof window === 'undefined') return null;
    try {
      const saved = window.sessionStorage.getItem(DEMO_SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [geminiStatus, setGeminiStatus] = useState(null);
  const [quotaPopup, setQuotaPopup] = useState(null);
  const [drafts, setDrafts] = useState(content);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  // Cek status koneksi Gemini API & pantau event token habis untuk sidebar + pop-up
  useEffect(() => {
    checkGeminiStatus(false).then(setGeminiStatus);

    const handleQuotaExhausted = (event) => {
      const detail = event?.detail || {};
      setGeminiStatus((prev) => ({
        ...(prev || {}),
        configured: true,
        connected: true,
        quotaStatus: 'exhausted',
        quotaExhausted: true,
        retryAfterSeconds: detail.retryAfterSeconds || null,
        message:
          detail.message || 'Token / kuota Gemini API telah mencapai batas.',
      }));
      setQuotaPopup({
        message:
          detail.message ||
          'Token / kuota Gemini API untuk akun ini telah habis.',
        retryAfterSeconds: detail.retryAfterSeconds || null,
      });
    };

    const handleUsageUpdated = (event) => {
      const stats = event?.detail;
      if (stats && !stats.quotaExhausted) {
        setGeminiStatus((prev) =>
          prev
            ? {
                ...prev,
                quotaExhausted: false,
                quotaStatus: stats.requests > 0 ? 'ok' : prev.quotaStatus,
              }
            : prev
        );
      }
    };

    window.addEventListener(GEMINI_QUOTA_EVENT, handleQuotaExhausted);
    window.addEventListener(GEMINI_USAGE_EVENT, handleUsageUpdated);
    return () => {
      window.removeEventListener(GEMINI_QUOTA_EVENT, handleQuotaExhausted);
      window.removeEventListener(GEMINI_USAGE_EVENT, handleUsageUpdated);
    };
  }, []);

  // Tutup pop-up token habis dengan tombol Escape
  useEffect(() => {
    if (!quotaPopup) return undefined;
    const handleEsc = (event) => {
      if (event.key === 'Escape') setQuotaPopup(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [quotaPopup]);

  // Sync draft saat data remote selesai dimuat
  useEffect(() => {
    setDrafts(content);
  }, [content]);

  // Listen Supabase Auth session jika sudah dikonfigurasi
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
      setAuthChecked(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveryMode(true);
      }
      setUser(session?.user || null);
      setAuthChecked(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  const showToast = (type, message) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
  };

  const handleDemoLogin = (demoUser) => {
    window.sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY);
    }
    setUser(null);
  };

  const handleSave = async () => {
    if (activeTab === 'supabase' || activeTab === 'gemini') return;
    setSaving(true);
    try {
      const result = await saveSection(activeTab, drafts[activeTab]);
      const deletedCount = result?.deletedFilesCount || 0;
      showToast(
        'success',
        isSupabaseConfigured
          ? deletedCount > 0
            ? `Perubahan disimpan ke Supabase & ${deletedCount} foto lama otomatis dihapus!`
            : 'Perubahan berhasil disimpan ke Supabase dan langsung live!'
          : 'Perubahan tersimpan di preview lokal browser ini.'
      );
    } catch (error) {
      showToast(
        'error',
        error?.message || 'Gagal menyimpan perubahan. Cek koneksi & izin RLS.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (activeTab === 'supabase' || activeTab === 'gemini') return;
    const confirmed = window.confirm(
      'Kembalikan semua konten pada halaman ini ke pengaturan awal?'
    );
    if (!confirmed) return;

    setSaving(true);
    try {
      const result = await resetSection(activeTab);
      const deletedCount = result?.deletedFilesCount || 0;
      showToast(
        'success',
        deletedCount > 0
          ? `Konten dikembalikan ke default & ${deletedCount} foto lama otomatis dihapus.`
          : 'Konten halaman dikembalikan ke default.'
      );
    } catch (error) {
      showToast('error', error?.message || 'Gagal mereset konten.');
    } finally {
      setSaving(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FBF7]">
        <Loader2 size={28} className="animate-spin text-[#37853F]" />
      </div>
    );
  }

  if (isRecoveryMode) {
    return (
      <AdminLogin
        initialMode="recovery"
        onDemoLogin={handleDemoLogin}
        onRecoveryComplete={() => setIsRecoveryMode(false)}
      />
    );
  }

  if (!user || isChangingPassword) {
    return (
      <AdminLogin
        onDemoLogin={handleDemoLogin}
        onPasswordChanging={setIsChangingPassword}
      />
    );
  }

  const currentTabMeta = TABS.find((t) => t.key === activeTab) || TABS[0];
  const isEditableTab = activeTab !== 'supabase' && activeTab !== 'gemini';
  const isGeminiExhausted = Boolean(
    geminiStatus?.quotaExhausted || geminiStatus?.quotaStatus === 'exhausted'
  );
  const isGeminiReady = Boolean(
    geminiStatus?.configured && geminiStatus?.connected && !isGeminiExhausted
  );

  return (
    <div className="flex min-h-screen bg-[#F5FAF5] text-slate-800">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar (diam/sticky di layar saat editor di-scroll) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-72 shrink-0 flex-col bg-gradient-to-b from-[#235B29] via-[#2F7236] to-[#37853F] text-white shadow-xl transition-all duration-300 lg:sticky lg:top-0 lg:h-screen ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${
          desktopSidebarOpen
            ? 'lg:w-72 lg:translate-x-0 lg:opacity-100'
            : 'lg:w-0 lg:-translate-x-full lg:overflow-hidden lg:opacity-0 lg:shadow-none'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#D0B566] bg-white p-0.5">
              <img
                src={logoSaqu}
                alt="Logo Sahabat Qur'an"
                className="h-full w-full rounded-full object-cover"
              />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-tight">
                Sahabat Qur&apos;an
              </p>
              <p className="text-[11px] text-[#D0B566]">Admin CMS</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 lg:hidden cursor-pointer"
            aria-label="Tutup menu"
          >
            <X size={18} />
          </button>

          <button
            type="button"
            onClick={() => setDesktopSidebarOpen(false)}
            title="Sembunyikan sidebar"
            aria-label="Sembunyikan sidebar"
            className="hidden rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white lg:inline-flex cursor-pointer"
          >
            <PanelLeftClose size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3.5">
          <p className="px-3 pb-2 text-[10px] font-bold tracking-[0.2em] text-white/60 uppercase">
            Kelola Halaman
          </p>
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveTab(tab.key);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#25612B] shadow-md'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon
                  size={17}
                  className={isActive ? 'text-[#37853F]' : 'text-[#D0B566]'}
                />
                <span className="flex-1 text-left">{tab.label}</span>
                {tab.key === 'gemini' && geminiStatus !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isGeminiExhausted
                        ? isActive
                          ? 'bg-red-100 text-red-700'
                          : 'bg-red-500/90 text-white'
                        : isGeminiReady
                          ? isActive
                            ? 'bg-[#EEF8EF] text-[#25612B]'
                            : 'bg-[#4FC359]/25 text-white'
                          : isActive
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#D0B566]/30 text-[#FBF7EC]'
                    }`}
                  >
                    {isGeminiExhausted
                      ? 'Habis'
                      : isGeminiReady
                        ? 'Aktif'
                        : 'Belum'}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/15 p-4">
          <div className="mb-3 rounded-xl bg-white/10 px-3.5 py-2.5">
            <p className="truncate text-xs font-semibold text-white">
              {user.email}
            </p>
            <p className="mt-0.5 text-[11px] text-[#D0B566]">
              {isSupabaseConfigured ? 'Supabase Live' : 'Mode Preview Lokal'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer"
          >
            <LogOut size={14} />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Action Bar */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#D5EBD7] bg-white/95 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-[#D5EBD7] p-2 text-[#37853F] hover:bg-[#EEF8EF] lg:hidden cursor-pointer"
              aria-label="Buka menu"
            >
              <Menu size={18} />
            </button>
            {!desktopSidebarOpen && (
              <button
                type="button"
                onClick={() => setDesktopSidebarOpen(true)}
                title="Tampilkan menu"
                aria-label="Tampilkan menu"
                className="hidden rounded-xl border border-[#D5EBD7] p-2 text-[#37853F] transition-colors hover:bg-[#EEF8EF] lg:inline-flex cursor-pointer"
              >
                <PanelLeftOpen size={18} />
              </button>
            )}
            <div>
              <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                Edit {currentTabMeta.label}
              </h1>
              <p className="text-xs text-slate-500">
                Ubah teks, foto, atau link lalu klik Simpan Perubahan
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={currentTabMeta.path || '/'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D5EBD7] bg-[#F7FBF7] px-4 py-2 text-xs font-semibold text-[#37853F] transition-colors hover:border-[#37853F] hover:bg-[#EEF8EF]"
            >
              Lihat Halaman
              <ExternalLink size={13} />
            </Link>

            {isEditableTab && (
              <>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw size={13} />
                  Reset
                </button>

                <Button
                  type="button"
                  variant="primary"
                  disabled={saving}
                  onClick={handleSave}
                  className="px-5 py-2 text-xs"
                >
                  {saving ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Save size={14} />
                  )}
                  {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </Button>
              </>
            )}
          </div>
        </header>

        {/* Toast Notification */}
        {toast && (
          <div className="fixed right-5 bottom-5 z-50">
            <div
              className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-xl ${
                toast.type === 'success'
                  ? 'border-[#4FC359] bg-[#25612B] text-white'
                  : 'border-red-300 bg-red-600 text-white'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 size={16} className="shrink-0 text-[#D0B566]" />
              ) : (
                <AlertCircle size={16} className="shrink-0 text-white" />
              )}
              <span>{toast.message}</span>
            </div>
          </div>
        )}

        {/* Active Page Editor */}
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
          {activeTab === 'home' && (
            <HomeEditor
              data={drafts.home}
              onChange={(next) => setDrafts((prev) => ({ ...prev, home: next }))}
            />
          )}
          {activeTab === 'programs' && (
            <ProgramsEditor
              data={drafts.programs}
              onChange={(next) =>
                setDrafts((prev) => ({ ...prev, programs: next }))
              }
            />
          )}
          {activeTab === 'gallery' && (
            <GalleryEditor
              data={drafts.gallery}
              onChange={(next) =>
                setDrafts((prev) => ({ ...prev, gallery: next }))
              }
            />
          )}
          {activeTab === 'about' && (
            <AboutEditor
              data={drafts.about}
              onChange={(next) =>
                setDrafts((prev) => ({ ...prev, about: next }))
              }
            />
          )}
          {activeTab === 'contact' && (
            <ContactEditor
              data={drafts.contact}
              onChange={(next) =>
                setDrafts((prev) => ({ ...prev, contact: next }))
              }
            />
          )}
          {activeTab === 'supabase' && <SupabaseGuidePanel />}
          {activeTab === 'gemini' && (
            <GeminiGuidePanel onStatusChange={setGeminiStatus} />
          )}
        </main>
      </div>

      {/* Pop-up Peringatan Token / Kuota Gemini AI Habis */}
      {quotaPopup &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gemini-quota-popup-title"
            onClick={() => setQuotaPopup(null)}
            className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <div
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-2xl border border-red-200 bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-red-100 bg-red-50 px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-xs">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <h2
                      id="gemini-quota-popup-title"
                      className="text-base font-bold text-red-900"
                    >
                      Token / Kuota Gemini AI Habis
                    </h2>
                    <p className="text-[11px] font-medium text-red-700">
                      Batas pemakaian gratis API saat ini telah tercapai
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setQuotaPopup(null)}
                  aria-label="Tutup peringatan"
                  className="rounded-lg p-1 text-red-500 transition-colors hover:bg-red-100 hover:text-red-800 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3.5 px-5 py-4 text-xs leading-relaxed text-slate-600">
                <div className="rounded-xl border border-red-100 bg-red-50/50 p-3 text-[11px] text-red-800">
                  {quotaPopup.message}
                  {quotaPopup.retryAfterSeconds && (
                    <p className="mt-1 font-bold">
                      Estimasi bisa dicoba lagi dalam ±{quotaPopup.retryAfterSeconds}{' '}
                      detik.
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-[#D5EBD7] bg-[#F7FBF7] p-3 text-slate-700">
                  <p className="font-bold text-[#25612B]">
                    Tombol ✨ Auto tetap bisa dipakai
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-600">
                    Sementara kuota Gemini habis, form otomatis beralih ke mode{' '}
                    <strong>Template Cerdas lokal</strong>. Untuk kembali
                    memakai AI Gemini, tunggu reset kuota atau ganti API Key di
                    Google AI Studio.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3.5">
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D5EBD7] bg-white px-3.5 py-2 text-xs font-semibold text-[#37853F] hover:bg-[#EEF8EF]"
                >
                  Google AI Studio
                  <ExternalLink size={12} />
                </a>
                {activeTab !== 'gemini' && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('gemini');
                      setQuotaPopup(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#37853F] to-[#4FC359] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-105 cursor-pointer"
                  >
                    <Sparkles size={13} />
                    Cek Koneksi Gemini
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setQuotaPopup(null)}
                  className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900 cursor-pointer"
                >
                  Mengerti
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
