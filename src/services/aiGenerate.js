const USAGE_STORAGE_KEY = 'saqu_gemini_usage_v1';
export const GEMINI_QUOTA_EVENT = 'saqu:gemini-quota-exhausted';
export const GEMINI_USAGE_EVENT = 'saqu:gemini-usage-updated';

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getGeminiUsageStats() {
  const today = getTodayKey();
  const empty = {
    date: today,
    requests: 0,
    totalTokens: 0,
    lastModel: '',
    quotaExhausted: false,
    quotaMessage: '',
    retryAfterSeconds: null,
    lastCheckedAt: '',
  };

  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.localStorage.getItem(USAGE_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    if (parsed?.date !== today) return empty;
    return { ...empty, ...parsed };
  } catch {
    return empty;
  }
}

function saveGeminiUsageStats(patch) {
  if (typeof window === 'undefined') return getGeminiUsageStats();
  const current = getGeminiUsageStats();
  const next = {
    ...current,
    ...patch,
    date: getTodayKey(),
  };
  try {
    window.localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Abaikan jika storage penuh
  }
  window.dispatchEvent(new CustomEvent(GEMINI_USAGE_EVENT, { detail: next }));
  return next;
}

function notifyQuotaExhausted({ message, retryAfterSeconds }) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(GEMINI_QUOTA_EVENT, {
      detail: {
        message:
          message ||
          'Token / kuota Gemini API untuk akun ini telah mencapai batas.',
        retryAfterSeconds: retryAfterSeconds || null,
      },
    })
  );
}

export async function requestAutoGenerate({
  fieldType = 'short_description',
  label = '',
  currentValue = '',
  context = '',
}) {
  const res = await fetch('/api/ai-generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fieldType,
      label,
      currentValue,
      context,
    }),
  });

  if (!res.ok) {
    throw new Error('Gagal membuat teks otomatis.');
  }

  const data = await res.json();
  const current = getGeminiUsageStats();

  if (data.source === 'gemini') {
    saveGeminiUsageStats({
      requests: current.requests + 1,
      totalTokens:
        current.totalTokens + Number(data.usage?.totalTokens || 0),
      lastModel: data.model || current.lastModel,
      quotaExhausted: false,
      quotaMessage: '',
      retryAfterSeconds: null,
      lastCheckedAt: new Date().toISOString(),
    });
  } else if (data.quotaExhausted) {
    saveGeminiUsageStats({
      quotaExhausted: true,
      quotaMessage:
        data.quotaMessage || 'Token / kuota Gemini API telah habis.',
      retryAfterSeconds: data.retryAfterSeconds || null,
      lastCheckedAt: new Date().toISOString(),
    });
    notifyQuotaExhausted({
      message: data.quotaMessage,
      retryAfterSeconds: data.retryAfterSeconds,
    });
  }

  return {
    text: data.text || '',
    source: data.source || 'template',
    model: data.model || '',
    usage: data.usage || null,
    quotaExhausted: Boolean(data.quotaExhausted),
    quotaMessage: data.quotaMessage || '',
    retryAfterSeconds: data.retryAfterSeconds || null,
  };
}

export async function checkGeminiStatus(runLiveTest = false) {
  try {
    const res = await fetch(
      runLiveTest ? '/api/ai-generate?test=1' : '/api/ai-generate'
    );
    if (!res.ok) {
      return {
        configured: false,
        connected: false,
        quotaStatus: 'unconfigured',
        quotaExhausted: false,
        message: 'Endpoint /api/ai-generate belum aktif.',
      };
    }

    const data = await res.json();
    const current = getGeminiUsageStats();

    if (runLiveTest) {
      if (data.quotaExhausted || data.quotaStatus === 'exhausted') {
        saveGeminiUsageStats({
          quotaExhausted: true,
          quotaMessage: data.message || 'Token / kuota Gemini API habis.',
          retryAfterSeconds: data.retryAfterSeconds || null,
          lastCheckedAt: new Date().toISOString(),
        });
        notifyQuotaExhausted({
          message: data.message,
          retryAfterSeconds: data.retryAfterSeconds,
        });
      } else if (data.connected && data.quotaStatus === 'ok') {
        saveGeminiUsageStats({
          requests: current.requests + 1,
          totalTokens:
            current.totalTokens + Number(data.usage?.totalTokens || 0),
          lastModel: data.model || current.lastModel,
          quotaExhausted: false,
          quotaMessage: '',
          retryAfterSeconds: null,
          lastCheckedAt: new Date().toISOString(),
        });
      }
    } else if (current.quotaExhausted && data.configured) {
      // Pertahankan status token habis terbaru di sesi hari ini sampai dites ulang
      return {
        ...data,
        quotaStatus: 'exhausted',
        quotaExhausted: true,
        retryAfterSeconds: current.retryAfterSeconds,
        message:
          current.quotaMessage ||
          'Token / kuota Gemini API habis pada pemakaian terakhir hari ini.',
      };
    }

    return data;
  } catch {
    return {
      configured: false,
      connected: false,
      quotaStatus: 'error',
      quotaExhausted: false,
      message: 'Tidak dapat memeriksa status Gemini API.',
    };
  }
}
