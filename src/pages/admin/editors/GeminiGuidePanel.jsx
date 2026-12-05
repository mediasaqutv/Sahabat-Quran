import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  Cpu,
  ExternalLink,
  Gauge,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { SectionCard } from '@/components/admin/AdminField';
import Button from '@/components/common/Button';
import {
  checkGeminiStatus,
  GEMINI_USAGE_EVENT,
  getGeminiUsageStats,
} from '@/services/aiGenerate';

export default function GeminiGuidePanel({ onStatusChange }) {
  const [status, setStatus] = useState(null);
  const [usage, setUsage] = useState(() => getGeminiUsageStats());
  const [checking, setChecking] = useState(true);
  const [testing, setTesting] = useState(false);

  const loadStatus = async (liveTest = false) => {
    if (liveTest) setTesting(true);
    else setChecking(true);

    try {
      const res = await checkGeminiStatus(liveTest);
      setStatus(res);
      setUsage(getGeminiUsageStats());
      if (onStatusChange) onStatusChange(res);
    } finally {
      setChecking(false);
      setTesting(false);
    }
  };

  useEffect(() => {
    loadStatus(false);

    const handleUsageUpdate = (event) => {
      if (event?.detail) {
        setUsage(event.detail);
      } else {
        setUsage(getGeminiUsageStats());
      }
    };
    window.addEventListener(GEMINI_USAGE_EVENT, handleUsageUpdate);
    return () => {
      window.removeEventListener(GEMINI_USAGE_EVENT, handleUsageUpdate);
    };
  }, []);

  const isExhausted = Boolean(
    status?.quotaExhausted || status?.quotaStatus === 'exhausted' || usage.quotaExhausted
  );
  const isConnected = Boolean(status?.configured && status?.connected && !isExhausted);
  const isTokenVerifiedOk = Boolean(
    isConnected && (status?.quotaStatus === 'ok' || usage.requests > 0)
  );

  const tokenStatusLabel = !status?.configured
    ? 'Belum Aktif'
    : isExhausted
      ? 'Token Habis'
      : isTokenVerifiedOk
        ? 'Tersedia (Aman)'
        : 'Siap Dicek';

  const tokenStatusColor = !status?.configured
    ? 'text-[#8E732B] bg-[#FBF7EC] border-[#D0B566]/55'
    : isExhausted
      ? 'text-red-700 bg-red-50 border-red-200'
      : isTokenVerifiedOk
        ? 'text-[#25612B] bg-[#EEF8EF] border-[#4FC359]/45'
        : 'text-slate-700 bg-slate-50 border-slate-200';

  return (
    <div className="space-y-6">
      <SectionCard
        title="Status Koneksi & Token Gemini API"
        subtitle="Pantau koneksi AI dan ketersediaan token/kuota untuk tombol ✨ Auto Generate"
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
            {testing ? 'Mengecek Token...' : 'Tes Koneksi & Cek Token'}
          </Button>
        }
      >
        {checking ? (
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#D5EBD7] bg-[#F9FDF9] p-4 text-xs font-semibold text-[#37853F]">
            <Loader2 size={16} className="animate-spin" />
            <span>Memeriksa status koneksi &amp; kuota Gemini API...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Banner Status Utama */}
            <div
              className={`flex items-start gap-3 rounded-2xl border p-4 ${
                isExhausted
                  ? 'border-red-200 bg-red-50'
                  : isConnected
                    ? 'border-[#4FC359]/50 bg-[#EEF8EF]'
                    : 'border-[#D0B566]/65 bg-[#FBF7EC]'
              }`}
            >
              {isExhausted ? (
                <AlertTriangle
                  size={20}
                  className="mt-0.5 shrink-0 text-red-600"
                />
              ) : isConnected ? (
                <CheckCircle2
                  size={20}
                  className="mt-0.5 shrink-0 text-[#37853F]"
                />
              ) : (
                <CloudOff
                  size={20}
                  className="mt-0.5 shrink-0 text-[#B39644]"
                />
              )}

              <div className="flex-1 text-sm">
                <p
                  className={`font-bold ${
                    isExhausted ? 'text-red-800' : 'text-slate-900'
                  }`}
                >
                  {isExhausted
                    ? 'Token / Kuota Gemini AI Habis (Batas Tercapai)'
                    : isConnected
                      ? 'Gemini API Terkoneksi (Token Tersedia)'
                      : 'Gemini API Belum Terkoneksi (Mode Fallback Template)'}
                </p>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    isExhausted ? 'text-red-700' : 'text-slate-600'
                  }`}
                >
                  {status?.message ||
                    usage.quotaMessage ||
                    'GEMINI_API_KEY belum terdeteksi. Saat ini tombol ✨ Auto Generate masih memakai template lokal.'}
                </p>

                {isExhausted && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {status?.retryAfterSeconds && (
                      <span className="inline-flex items-center rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 border border-red-200">
                        Estimasi reset: ±{status.retryAfterSeconds} detik
                      </span>
                    )}
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-red-700"
                    >
                      Cek / Ganti API Key di AI Studio
                      <ExternalLink size={11} />
                    </a>
                  </div>
                )}

                {!isExhausted && status?.sample && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#25612B]">
                    <Sparkles size={12} className="text-[#37853F]" />
                    Respons Tes AI: &ldquo;{status.sample}&rdquo;
                  </p>
                )}
              </div>
            </div>

            {/* Grid Ringkasan Status Token & Pemakaian Hari Ini */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    Status Token
                  </span>
                  <Gauge size={14} className="text-[#37853F]" />
                </div>
                <div className="mt-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${tokenStatusColor}`}
                  >
                    {tokenStatusLabel}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  {isExhausted
                    ? 'Auto-fallback ke template lokal aktif'
                    : 'Pop-up otomatis muncul jika token habis'}
                </p>
              </div>

              <div className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    Pemakaian Hari Ini
                  </span>
                  <Activity size={14} className="text-[#37853F]" />
                </div>
                <p className="mt-1.5 text-lg font-extrabold text-slate-900">
                  {usage.requests}{' '}
                  <span className="text-xs font-semibold text-slate-500">
                    request
                  </span>
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Total:{' '}
                  <strong className="text-slate-700">
                    {usage.totalTokens.toLocaleString('id-ID')} token
                  </strong>
                </p>
              </div>

              <div className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    Model AI Aktif
                  </span>
                  <Cpu size={14} className="text-[#37853F]" />
                </div>
                <p className="mt-1.5 truncate text-sm font-bold text-[#25612B]">
                  {status?.model || usage.lastModel || 'Auto-Detect Flash'}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Otomatis memilih Gemini Flash terbaru
                </p>
              </div>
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
