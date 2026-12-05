import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CloudOff,
  Database,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SectionCard } from '@/components/admin/AdminField';
import Button from '@/components/common/Button';
import { useSiteContent } from '@/context/ContentContext';
import { isSupabaseConfigured } from '@/services/supabase';
import { formatFileSize } from '@/utils/imageOptimizer';

export default function SupabaseGuidePanel() {
  const { cleanupUnusedMedia } = useSiteContent();
  const [cleaning, setCleaning] = useState(false);
  const [cleanResult, setCleanResult] = useState(null);
  const [cleanError, setCleanError] = useState('');

  const handleCleanup = async () => {
    const confirmed = window.confirm(
      'Pindai bucket saqu-media dan hapus semua foto lama yang tidak terpakai lagi di halaman website?'
    );
    if (!confirmed) return;

    setCleaning(true);
    setCleanError('');
    setCleanResult(null);
    try {
      const res = await cleanupUnusedMedia();
      setCleanResult(res);
    } catch (err) {
      setCleanError(err?.message || 'Gagal membersihkan file tidak terpakai.');
    } finally {
      setCleaning(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Status Koneksi Supabase"
        subtitle="Database & penyimpanan gambar online agar perubahan langsung tampil ke semua pengunjung"
      >
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${
            isSupabaseConfigured
              ? 'border-[#4FC359]/50 bg-[#EEF8EF]'
              : 'border-[#D0B566]/60 bg-[#FBF7EC]'
          }`}
        >
          {isSupabaseConfigured ? (
            <CheckCircle2
              size={20}
              className="mt-0.5 shrink-0 text-[#37853F]"
            />
          ) : (
            <CloudOff size={20} className="mt-0.5 shrink-0 text-[#B39644]" />
          )}
          <div className="text-sm">
            <p className="font-bold text-slate-900">
              {isSupabaseConfigured
                ? 'Terhubung ke Supabase (Mode Live Online)'
                : 'Belum Terhubung ke Supabase (Mode Preview Lokal)'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {isSupabaseConfigured
                ? 'Semua perubahan yang Anda klik "Simpan" akan tersimpan di database Supabase dan langsung tampil bagi seluruh pengunjung website.'
                : 'Saat ini perubahan disimpan di browser ini saja (LocalStorage) untuk preview. Ikuti 4 langkah singkat di bawah agar dashboard tersambung ke Supabase online gratis.'}
            </p>
          </div>
        </div>
      </SectionCard>

      {isSupabaseConfigured && (
        <SectionCard
          title="Perawatan Penyimpanan Foto (saqu-media)"
          subtitle="Foto yang diganti atau dihapus otomatis dibersihkan saat Anda klik Simpan Perubahan"
          action={
            <Button
              type="button"
              variant="primary"
              disabled={cleaning}
              onClick={handleCleanup}
              className="px-4 py-2 text-xs"
            >
              {cleaning ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Trash2 size={14} />
              )}
              {cleaning ? 'Memindai...' : 'Bersihkan Foto Tidak Terpakai'}
            </Button>
          }
        >
          <div className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4 text-xs leading-relaxed text-slate-600">
            <p className="font-semibold text-slate-800">
              Auto-Hapus Aktif di Bucket <code>saqu-media</code>
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              <li>
                Foto yang baru saja salah upload lalu klik <strong>Hapus Foto</strong>{' '}
                atau ditimpa akan langsung terhapus otomatis dari Storage.
              </li>
              <li>
                Foto lama yang diganti atau kartunya dihapus akan otomatis terhapus
                dari Storage begitu Anda klik <strong>Simpan Perubahan</strong>.
              </li>
              <li>
                Gunakan tombol <strong>Bersihkan Foto Tidak Terpakai</strong> di
                kanan atas untuk menghapus sisa foto lama yang sempat menumpuk
                sebelumnya.
              </li>
            </ul>
          </div>

          {cleanResult && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#4FC359]/50 bg-[#EEF8EF] px-4 py-3 text-xs font-semibold text-[#25612B]">
              <Sparkles size={15} className="mt-0.5 shrink-0 text-[#37853F]" />
              <span>
                {cleanResult.deletedCount > 0
                  ? `Berhasil menghapus ${cleanResult.deletedCount} foto tidak terpakai dari ${cleanResult.totalScanned} file (menghemat ${formatFileSize(cleanResult.totalBytesFreed)}).`
                  : `Storage sudah bersih! Seluruh ${cleanResult.totalScanned} file di saqu-media sedang aktif terpakai.`}
              </span>
            </div>
          )}

          {cleanError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{cleanError}</span>
            </div>
          )}
        </SectionCard>
      )}

      <SectionCard
        title="Cara Menghubungkan Supabase (4 Langkah)"
        subtitle="Gratis dan cukup dilakukan sekali saja"
      >
        <ol className="space-y-4 text-sm text-slate-700">
          <li className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4">
            <p className="font-bold text-[#37853F]">
              1. Buat Proyek Gratis di Supabase
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Daftar/login di{' '}
              <a
                href="https://supabase.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#37853F] underline"
              >
                supabase.com
              </a>
              , lalu klik <strong>New Project</strong> (pilih region Singapore
              agar cepat diakses dari Indonesia).
            </p>
          </li>

          <li className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4">
            <p className="font-bold text-[#37853F]">
              2. Jalankan Script Tabel &amp; Storage
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Buka menu <strong>SQL Editor</strong> di dashboard Supabase, salin
              seluruh isi file <code>supabase/schema.sql</code> dari proyek ini,
              lalu klik <strong>Run</strong>. Tabel <code>site_content</code>{' '}
              dan bucket foto <code>saqu-media</code> akan otomatis terbuat.
            </p>
          </li>

          <li className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4">
            <p className="font-bold text-[#37853F]">
              3. Buat Akun Email &amp; Password Admin
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Di Supabase, buka <strong>Authentication → Users → Add user</strong>{' '}
              (Create new user), masukkan email dan password admin Anda, dan
              centang <em>Auto Confirm User</em>.
            </p>
          </li>

          <li className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4">
            <p className="font-bold text-[#37853F]">
              4. Masukkan API Key ke File <code>.env</code> (dan Hosting)
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Buka <strong>Project Settings → API</strong> di Supabase, lalu
              salin <strong>Project URL</strong> dan <strong>anon public key</strong>{' '}
              ke file <code>.env</code> di folder proyek Anda (serta Environment
              Variables di Vercel/Netlify jika deploy online):
            </p>
            <pre className="mt-2.5 overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-emerald-300">
{`VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...`}
            </pre>
          </li>
        </ol>

        <div className="flex items-center gap-2 rounded-xl bg-[#EEF8EF] px-4 py-3 text-xs text-[#25612B]">
          <Database size={15} className="shrink-0" />
          <span>
            Setelah mengisi file <code>.env</code>, restart <code>npm run dev</code>{' '}
            agar koneksi Supabase langsung aktif.
          </span>
        </div>
      </SectionCard>
    </div>
  );
}
