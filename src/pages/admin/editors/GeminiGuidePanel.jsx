import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CloudOff,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { SectionCard } from '@/components/admin/AdminField';
import Button from '@/components/common/Button';
import { checkGeminiStatus } from '@/services/aiGenerate';

export default function GeminiGuidePanel({ onStatusChange }) {
  const [status, setStatus] = useState(null);
  const [checking, setChecking] = useState(true);
  const [testing, setTesting] = useState(false);

  const loadStatus = async (liveTest = false) => {
    if (liveTest) setTesting(true);
    else setChecking(true);

    try {
      const res = await checkGeminiStatus(liveTest);
      setStatus(res);
      if (onStatusChange) onStatusChange(res);
    } finally {
      setChecking(false);
      setTesting(false);
    }
  };

  useEffect(() => {
    loadStatus(false);
  }, []);

  const isConnected = Boolean(status?.configured && status?.connected);

  return (
    <div className="space-y-6">
      <SectionCard
        title="Status Koneksi Gemini API"
        subtitle="AI untuk fitur tombol ✨ Auto Generate di seluruh form Admin Dashboard"
        action={
          <Button
            type="button"
            variant="primary"
            disabled={checking || testing}
            onClick={() => loadStatus(true)}
            className="px-4 py-2 text-xs"
          >
            {testing ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <RefreshCw size={14} />
            )}
            {testing ? 'Mengetes...' : 'Tes Koneksi Gemini'}
          </Button>
        }
      >
        {checking ? (
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#D5EBD7] bg-[#F9FDF9] p-4 text-xs font-semibold text-[#37853F]">
            <Loader2 size={16} className="animate-spin" />
            <span>Memeriksa status koneksi Gemini API...</span>
          </div>
        ) : (
          <div
            className={`flex items-start gap-3 rounded-2xl border p-4 ${
              isConnected
                ? 'border-[#4FC359]/50 bg-[#EEF8EF]'
                : 'border-[#D0B566]/65 bg-[#FBF7EC]'
            }`}
          >
            {isConnected ? (
              <CheckCircle2
                size={20}
                className="mt-0.5 shrink-0 text-[#37853F]"
              />
            ) : (
              <CloudOff size={20} className="mt-0.5 shrink-0 text-[#B39644]" />
            )}
            <div className="text-sm">
              <p className="font-bold text-slate-900">
                {isConnected
                  ? 'Gemini API Terkoneksi (AI Aktif)'
                  : 'Gemini API Belum Terkoneksi (Mode Fallback Template)'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {status?.message ||
                  'GEMINI_API_KEY belum terdeteksi. Saat ini tombol ✨ Auto Generate masih memakai template lokal.'}
              </p>
              {status?.sample && (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#25612B]">
                  <Sparkles size={12} className="text-[#37853F]" />
                  Respons Tes AI: &ldquo;{status.sample}&rdquo;
                </p>
              )}
            </div>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Cara Menghubungkan Gemini API (Gratis)"
        subtitle="Cukup dilakukan sekali di lokal (.env) dan Vercel"
      >
        <ol className="grid gap-4 md:grid-cols-2">
          <li className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4">
            <p className="text-sm font-bold text-[#37853F]">
              1. Buat API Key Gratis di Google AI Studio
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Buka{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#37853F] underline"
              >
                aistudio.google.com/apikey
              </a>
              , login dengan akun Google (boleh berbeda email dengan admin),
              lalu klik <strong>Create API key</strong>.
            </p>
          </li>

          <li className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4">
            <p className="text-sm font-bold text-[#37853F]">
              2. Tempel di File <code>.env</code> (Lokal)
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Tambahkan baris berikut di file <code>.env</code> lalu restart{' '}
              <code>npm run dev</code>:
            </p>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-2.5 text-[11px] text-emerald-300">
              GEMINI_API_KEY=AIzaSy...
            </pre>
          </li>

          <li className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4">
            <p className="text-sm font-bold text-[#37853F]">
              3. Tambahkan ke Vercel (Online)
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Buka <strong>Vercel → Settings → Environment Variables</strong> →{' '}
              <strong>Add Environment Variable</strong> → pilih Type{' '}
              <strong>Secret</strong>, Key <code>GEMINI_API_KEY</code>, lalu
              tempel API key Anda &amp; klik <strong>Save</strong>.
            </p>
          </li>

          <li className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4">
            <p className="text-sm font-bold text-[#37853F]">
              4. Redeploy &amp; Tes Koneksi
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Klik <strong>Deployments → ... → Redeploy</strong> di Vercel.
              Setelah aktif, tekan tombol <strong>Tes Koneksi Gemini</strong> di
              kanan atas halaman ini untuk memastikan AI merespons!
            </p>
          </li>
        </ol>
      </SectionCard>
    </div>
  );
}
