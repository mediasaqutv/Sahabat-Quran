import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import Button from '@/components/common/Button';
import { isSupabaseConfigured, supabase } from '@/services/supabase';
import logoSaqu from '@/assets/images/logo-saqu.jpg';

const DEMO_EMAIL = 'admin@sahabatquran.id';
const DEMO_PASS = 'admin123';

export default function AdminLogin({
  onDemoLogin,
  initialMode = 'login', // 'login' | 'change' | 'recovery'
  onRecoveryComplete,
  onPasswordChanging,
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'change' | 'recovery'
  const [changeTab, setChangeTab] = useState('direct'); // 'direct' | 'email'

  const [email, setEmail] = useState(isSupabaseConfigured ? '' : DEMO_EMAIL);
  const [password, setPassword] = useState(
    isSupabaseConfigured ? '' : DEMO_PASS
  );
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const resetMessages = () => {
    setError('');
    setSuccess('');
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    resetMessages();
    setLoading(true);

    try {
      if (isSupabaseConfigured && supabase) {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) {
          setError('Email atau password admin salah. Silakan cek kembali.');
        }
      } else {
        if (email.trim() === DEMO_EMAIL && password === DEMO_PASS) {
          onDemoLogin({ email: DEMO_EMAIL, mode: 'local' });
        } else {
          setError(
            `Mode lokal memakai akun preview: ${DEMO_EMAIL} / ${DEMO_PASS}`
          );
        }
      }
    } catch (err) {
      setError(err?.message || 'Terjadi kesalahan saat masuk.');
    } finally {
      setLoading(false);
    }
  };

  const handleDirectPasswordChange = async (event) => {
    event.preventDefault();
    resetMessages();

    if (newPassword.length < 6) {
      setError('Password baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password baru tidak cocok.');
      return;
    }
    if (newPassword === oldPassword) {
      setError('Password baru harus berbeda dari password lama.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError(
        'Fitur ganti password memerlukan koneksi Supabase yang aktif.'
      );
      return;
    }

    setLoading(true);
    if (onPasswordChanging) onPasswordChanging(true);
    try {
      // 1. Verifikasi email & password lama
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: oldPassword,
      });
      if (signInError) {
        setError('Email atau password lama salah.');
        return;
      }

      // 2. Perbarui ke password baru
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (updateError) {
        await supabase.auth.signOut();
        setError(updateError.message || 'Gagal mengganti password.');
        return;
      }

      // 3. Logout agar admin masuk kembali dengan password baru
      await supabase.auth.signOut();
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPassword('');
      setMode('login');
      setSuccess(
        'Password berhasil diganti! Silakan masuk menggunakan password baru Anda.'
      );
    } catch (err) {
      setError(err?.message || 'Terjadi kesalahan saat mengganti password.');
    } finally {
      if (onPasswordChanging) onPasswordChanging(false);
      setLoading(false);
    }
  };

  const handleSendResetEmail = async (event) => {
    event.preventDefault();
    resetMessages();

    if (!isSupabaseConfigured || !supabase) {
      setError('Fitur reset via email memerlukan koneksi Supabase yang aktif.');
      return;
    }

    setLoading(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/admin`,
        }
      );
      if (resetError) {
        setError(resetError.message || 'Gagal mengirim link reset password.');
        return;
      }
      setSuccess(
        `Link reset password telah dikirim ke ${email.trim()}. Silakan cek kotak masuk atau folder spam email Anda.`
      );
    } catch (err) {
      setError(err?.message || 'Gagal mengirim email reset password.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecoverySubmit = async (event) => {
    event.preventDefault();
    resetMessages();

    if (newPassword.length < 6) {
      setError('Password baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password baru tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (updateError) {
        setError(updateError.message || 'Gagal menyimpan password baru.');
        return;
      }
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('Password baru berhasil disimpan!');
      if (onRecoveryComplete) onRecoveryComplete();
    } catch (err) {
      setError(err?.message || 'Terjadi kesalahan saat menyimpan password.');
    } finally {
      setLoading(false);
    }
  };

  const headerSubtitle =
    mode === 'recovery'
      ? 'Buat password baru untuk akun admin Anda'
      : mode === 'change'
        ? 'Perbarui password akun admin Sahabat Qur’an'
        : 'Masuk untuk mengelola konten website per halaman';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#235B29] via-[#37853F] to-[#4FC359] p-4">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#D0B566]/50 bg-white shadow-2xl shadow-black/25">
        <div className="bg-gradient-to-r from-[#25612B] to-[#37853F] px-7 py-7 text-center text-white">
          <div className="mx-auto flex h-18 w-18 items-center justify-center overflow-hidden rounded-full border-2 border-[#D0B566] bg-white p-0.5 shadow-lg">
            <img
              src={logoSaqu}
              alt="Logo Sahabat Qur'an"
              className="h-full w-full rounded-full object-cover"
            />
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight">
            Admin Dashboard Sahabat Qur&apos;an
          </h1>
          <p className="mt-1 text-xs text-white/80">{headerSubtitle}</p>
        </div>

        <div className="p-7">
          {!isSupabaseConfigured && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#D0B566]/50 bg-[#FBF7EC] p-3.5 text-xs text-slate-700">
              <Info size={16} className="mt-0.5 shrink-0 text-[#B39644]" />
              <div>
                <p className="font-bold text-[#8E732B]">
                  Mode Preview Lokal Aktif
                </p>
                <p className="mt-0.5 leading-relaxed">
                  Supabase belum diisi di file <code>.env</code>. Hubungkan
                  Supabase agar fitur login &amp; ganti password aktif penuh.
                </p>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#4FC359]/45 bg-[#EEF8EF] px-3.5 py-3 text-xs font-medium text-[#25612B]">
              <CheckCircle2
                size={16}
                className="mt-0.5 shrink-0 text-[#37853F]"
              />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          {/* MODE 1: FORM LOGIN */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                >
                  Email Admin
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@sahabatquran.id"
                    className="w-full rounded-xl border border-[#D5EBD7] bg-[#FBFDFB] py-2.5 pr-4 pl-10 text-sm text-slate-800 focus:border-[#37853F] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="admin-password"
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#D5EBD7] bg-[#FBFDFB] py-2.5 pr-10 pl-10 text-sm text-slate-800 focus:border-[#37853F] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    aria-label="Tampilkan atau sembunyikan password"
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-[#37853F] cursor-pointer"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={loading}
                  className="w-full"
                >
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  {loading ? 'Memproses...' : 'Masuk Dashboard'}
                </Button>

                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setMode('change');
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#D5EBD7] bg-[#F7FBF7] px-5 py-2.5 text-sm font-semibold text-[#37853F] transition-colors hover:border-[#37853F] hover:bg-[#EEF8EF] cursor-pointer"
                >
                  <KeyRound size={15} />
                  Ganti Password
                </button>
              </div>
            </form>
          )}

          {/* MODE 2: GANTI PASSWORD (LANGSUNG / RESET VIA EMAIL) */}
          {mode === 'change' && (
            <div>
              <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl border border-[#D5EBD7] bg-[#F7FBF7] p-1">
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setChangeTab('direct');
                  }}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                    changeTab === 'direct'
                      ? 'bg-gradient-to-r from-[#37853F] to-[#4FC359] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#37853F]'
                  }`}
                >
                  Ganti Langsung
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setChangeTab('email');
                  }}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                    changeTab === 'email'
                      ? 'bg-gradient-to-r from-[#37853F] to-[#4FC359] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#37853F]'
                  }`}
                >
                  Lupa / Via Email
                </button>
              </div>

              {changeTab === 'direct' ? (
                <form
                  onSubmit={handleDirectPasswordChange}
                  className="space-y-3.5"
                >
                  <div>
                    <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                      Email Admin
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@sahabatquran.id"
                      className="mt-1.5 w-full rounded-xl border border-[#D5EBD7] bg-[#FBFDFB] px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#37853F] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                      Password Lama
                    </label>
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      placeholder="Masukkan password lama"
                      className="mt-1.5 w-full rounded-xl border border-[#D5EBD7] bg-[#FBFDFB] px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#37853F] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                      Password Baru (Min. 6 Karakter)
                    </label>
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Masukkan password baru"
                      className="mt-1.5 w-full rounded-xl border border-[#D5EBD7] bg-[#FBFDFB] px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#37853F] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                      Ulangi Password Baru
                    </label>
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ketik ulang password baru"
                      className="mt-1.5 w-full rounded-xl border border-[#D5EBD7] bg-[#FBFDFB] px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#37853F] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showPass}
                      onChange={(e) => setShowPass(e.target.checked)}
                      className="accent-[#37853F]"
                    />
                    Tampilkan password
                  </label>

                  <Button
                    type="submit"
                    variant="primary"
                    disabled={loading}
                    className="w-full"
                  >
                    {loading && <Loader2 size={16} className="animate-spin" />}
                    {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleSendResetEmail} className="space-y-4">
                  <p className="text-xs leading-relaxed text-slate-600">
                    Masukkan email admin Anda. Supabase akan mengirimkan link
                    untuk membuat password baru langsung ke email tersebut.
                  </p>
                  <div>
                    <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                      Email Admin
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@sahabatquran.id"
                      className="mt-1.5 w-full rounded-xl border border-[#D5EBD7] bg-[#FBFDFB] px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#37853F] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={loading}
                    className="w-full"
                  >
                    {loading && <Loader2 size={16} className="animate-spin" />}
                    {loading ? 'Mengirim...' : 'Kirim Link Reset ke Email'}
                  </Button>
                </form>
              )}

              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setMode('login');
                }}
                className="mt-4 flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-[#37853F] hover:underline cursor-pointer"
              >
                <ArrowLeft size={14} />
                Kembali ke Login
              </button>
            </div>
          )}

          {/* MODE 3: BUAT PASSWORD BARU (DARI LINK EMAIL RECOVERY SUPABASE) */}
          {mode === 'recovery' && (
            <form onSubmit={handleRecoverySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                  Password Baru (Min. 6 Karakter)
                </label>
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Masukkan password baru"
                  className="mt-1.5 w-full rounded-xl border border-[#D5EBD7] bg-[#FBFDFB] px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#37853F] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                  Ulangi Password Baru
                </label>
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang password baru"
                  className="mt-1.5 w-full rounded-xl border border-[#D5EBD7] bg-[#FBFDFB] px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#37853F] focus:bg-white focus:outline-none"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="w-full"
              >
                {loading && <Loader2 size={16} className="animate-spin" />}
                {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
              </Button>
            </form>
          )}

          <div className="mt-5 border-t border-[#EEF8EF] pt-4 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#37853F] hover:underline"
            >
              <ArrowLeft size={14} />
              Kembali ke Website Utama
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
