import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Info, Loader2, Lock, Mail } from 'lucide-react';
import Button from '@/components/common/Button';
import { isSupabaseConfigured, supabase } from '@/services/supabase';
import logoSaqu from '@/assets/images/logo-saqu.jpg';

const DEMO_EMAIL = 'admin@sahabatquran.id';
const DEMO_PASS = 'admin123';

export default function AdminLogin({ onDemoLogin }) {
  const [email, setEmail] = useState(isSupabaseConfigured ? '' : DEMO_EMAIL);
  const [password, setPassword] = useState(
    isSupabaseConfigured ? '' : DEMO_PASS
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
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
          <p className="mt-1 text-xs text-white/80">
            Masuk untuk mengelola konten website per halaman
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-7">
          {!isSupabaseConfigured && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#D0B566]/50 bg-[#FBF7EC] p-3.5 text-xs text-slate-700">
              <Info size={16} className="mt-0.5 shrink-0 text-[#B39644]" />
              <div>
                <p className="font-bold text-[#8E732B]">
                  Mode Preview Lokal Aktif
                </p>
                <p className="mt-0.5 leading-relaxed">
                  Supabase belum diisi di file <code>.env</code>. Anda tetap
                  bisa masuk untuk mencoba dashboard dengan akun default di
                  bawah, lalu hubungkan Supabase kapan saja.
                </p>
              </div>
            </div>
          )}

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
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#D5EBD7] bg-[#FBFDFB] py-2.5 pr-4 pl-10 text-sm text-slate-800 focus:border-[#37853F] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            className="w-full"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading ? 'Memproses...' : 'Masuk Dashboard'}
          </Button>

          <div className="pt-2 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#37853F] hover:underline"
            >
              <ArrowLeft size={14} />
              Kembali ke Website Utama
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
