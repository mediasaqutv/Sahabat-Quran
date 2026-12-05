const TEMPLATE_BANK = {
  badge: [
    'Lembaga Pendidikan Al-Qur’an & Kesetaraan',
    'Pendidikan Qur’ani Terpadu Depok',
    'Bimbingan Al-Qur’an & Kesetaraan Resmi',
    'Membangun Generasi Cinta Al-Qur’an',
  ],
  headline: [
    'Membentuk Generasi Qur’ani yang Beradab & Berilmu',
    'Belajar Al-Qur’an Lebih Terarah untuk Setiap Usia',
    'Menyatukan Tahsin, Tahfizh, dan Pendidikan Kesetaraan',
    'Langkah Awal Menuju Keluarga Dekat dengan Al-Qur’an',
  ],
  highlight: [
    "Sahabat Qur'an",
    'Generasi Qur’ani',
    'Adab Mulia',
    'Cahaya Ilmu',
  ],
  button: [
    'Lihat Program Unggulan',
    'Pelajari Selengkapnya',
    'Chat Admin Sekarang',
    'Eksplorasi Program',
  ],
  description: [
    "Sahabat Qur'an menghadirkan pembelajaran Al-Qur’an yang hangat, terstruktur, dan ramah untuk anak-anak hingga dewasa—dipadukan dengan Pesantren Tahfizh serta pendidikan kesetaraan PKBM Paket A, B, dan C.",
    'Dengan pendampingan pengajar dan musyrif berpengalaman, setiap peserta didik dibimbing secara bertahap mulai dari kelancaran membaca, penjagaan hafalan, hingga pembentukan adab sehari-hari.',
    'Lingkungan belajar yang tenang, bersih, dan penuh kekeluargaan menjadikan proses mendalami Al-Qur’an sekaligus menuntaskan pendidikan formal terasa lebih nyaman dan bermakna.',
  ],
  short_description: [
    'Pembelajaran bertahap yang hangat dan terarah bersama pengajar berpengalaman.',
    'Dokumentasi kegiatan belajar yang menumbuhkan kecintaan pada Al-Qur’an dan adab islami.',
    'Suasana kelas yang kondusif untuk mendukung perkembangan bacaan, hafalan, dan karakter.',
    'Program terstruktur dengan pendampingan personal serta evaluasi capaian secara berkala.',
  ],
  bullets: [
    'Bimbingan bertahap bersama pengajar berpengalaman\nKelompok belajar kondusif dengan evaluasi rutin\nLingkungan islami yang hangat dan beradab',
    'Kurikulum terarah dan mudah diikuti pemula\nPendampingan personal untuk setiap peserta didik\nLaporan perkembangan belajar secara berkala',
    'Terintegrasi dengan pembinaan adab dan akhlak\nJadwal belajar fleksibel dan terstruktur\nTerbuka untuk santri mukim maupun masyarakat umum',
  ],
  title: [
    'Pembelajaran Terbimbing & Terarah',
    'Pembinaan Adab & Kemandirian Santri',
    'Suasana Belajar Nyaman & Kondusif',
    'Pendampingan Personal Setiap Peserta',
  ],
  footer_desc: [
    "Lembaga pendidikan Al-Qur’an dan kesetaraan di Depok yang menaungi Tahsin Anak-Anak & Dewasa, Pesantren Tahfizh, serta PKBM Paket A, B, dan C.",
    "Sahabat Qur'an Depok hadir menemani langkah belajar Al-Qur’an dan pendidikan kesetaraan resmi Paket A, B, dan C bagi seluruh lapisan masyarakat.",
  ],
};

function pickDifferent(list, currentValue = '') {
  if (!list || !list.length) return '';
  const cleaned = String(currentValue || '').trim().toLowerCase();
  const candidates = list.filter((item) => item.trim().toLowerCase() !== cleaned);
  const pool = candidates.length ? candidates : list;
  return pool[Math.floor(Math.random() * pool.length)];
}

function generateSmartFallback({
  fieldType = 'short_description',
  label = '',
  currentValue = '',
  context = '',
}) {
  const ctx = String(context || '').trim();
  const lbl = String(label || '').trim();

  if (ctx) {
    if (fieldType === 'short_description') {
      const variants = [
        `Cuplikan dan informasi seputar ${ctx} di lingkungan belajar Sahabat Qur'an yang hangat dan terarah.`,
        `Dokumentasi ${ctx} sebagai bagian dari pembinaan Al-Qur’an, adab, dan pendidikan di Sahabat Qur'an.`,
        `Melihat lebih dekat kegiatan ${ctx} bersama pengajar dan keluarga besar Sahabat Qur'an.`,
        `Rangkaian kegiatan ${ctx} yang dirancang terstruktur agar nyaman diikuti dan penuh manfaat.`,
      ];
      return pickDifferent(variants, currentValue);
    }

    if (fieldType === 'description') {
      const variants = [
        `Program ${ctx} di Sahabat Qur'an dirancang dengan metode bertahap, sabar, dan terarah agar setiap peserta didik dapat berkembang optimal sesuai kemampuannya.`,
        `Melalui ${ctx}, Sahabat Qur'an menghadirkan suasana belajar yang tenang, suportif, dan bernilai Qur’ani dengan pendampingan langsung dari pengajar berpengalaman.`,
        `${ctx} menjadi bagian dari komitmen Sahabat Qur'an dalam memadukan pembinaan Al-Qur’an, keteladanan adab, serta kesiapan akademik bagi santri dan masyarakat umum.`,
      ];
      return pickDifferent(variants, currentValue);
    }

    if (fieldType === 'title' && lbl.toLowerCase().includes('foto')) {
      const variants = [
        `Dokumentasi Kegiatan ${ctx}`,
        `Suasana Belajar ${ctx} Sahabat Qur'an`,
        `Momen Kebersamaan ${ctx}`,
      ];
      return pickDifferent(variants, currentValue);
    }

    if (fieldType === 'bullets') {
      const variants = [
        `Bimbingan ${ctx} secara bertahap dan mudah diikuti\nPendampingan langsung oleh pengajar berpengalaman\nEvaluasi perkembangan belajar secara berkala`,
        `Materi ${ctx} disusun terstruktur sesuai level peserta\nLingkungan belajar hangat, bersih, dan kondusif\nTerintegrasi dengan pembinaan adab dan akhlak islami`,
      ];
      return pickDifferent(variants, currentValue);
    }
  }

  return pickDifferent(
    TEMPLATE_BANK[fieldType] || TEMPLATE_BANK.short_description,
    currentValue
  );
}

let cachedModelsKey = '';
let cachedModels = null;
let cachedModelsAt = 0;

function scoreModelName(name) {
  const lower = String(name || '').toLowerCase();
  if (!lower.startsWith('gemini-')) return -1000;
  if (
    /(embedding|imagen|veo|tts|audio|live|image|vision|robotics|computer-use|aqa|deep-research|learnlm)/.test(
      lower
    )
  ) {
    return -1000;
  }

  let score = 0;
  const verMatch = lower.match(/gemini-(\d+(?:\.\d+)?)/);
  if (verMatch) {
    score += parseFloat(verMatch[1]) * 100;
  }
  if (lower.includes('flash')) score += 60;
  if (lower.includes('flash-lite')) score -= 10;
  if (lower.includes('latest')) score += 15;
  if (lower.includes('preview') || lower.includes('exp')) score -= 5;
  if (lower.includes('pro')) score += 20;
  return score;
}

async function getAvailableGeminiModels(apiKey, forceRefresh = false) {
  const keySig = apiKey.slice(-8);
  const now = Date.now();
  if (
    !forceRefresh &&
    cachedModels &&
    cachedModelsKey === keySig &&
    now - cachedModelsAt < 10 * 60 * 1000
  ) {
    return cachedModels;
  }

  const preferred = process.env.GEMINI_MODEL?.trim();
  const fallbackList = [
    ...(preferred ? [preferred] : []),
    'gemini-flash-latest',
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
  ];

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
        apiKey
      )}&pageSize=100`
    );
    if (!res.ok) return fallbackList;
    const json = await res.json();
    const discovered = (json?.models || [])
      .filter(
        (m) =>
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent')
      )
      .map((m) => String(m.name || '').replace(/^models\//, ''))
      .filter((name) => scoreModelName(name) > 0)
      .sort((a, b) => scoreModelName(b) - scoreModelName(a));

    if (discovered.length) {
      const merged = [
        ...(preferred ? [preferred] : []),
        ...discovered.filter((m) => m !== preferred),
      ].slice(0, 6);
      cachedModelsKey = keySig;
      cachedModels = merged;
      cachedModelsAt = now;
      return merged;
    }
  } catch {
    // Gunakan daftar fallback jika discovery gagal
  }

  return fallbackList;
}

function isQuotaExceededError(status, message = '') {
  if (status === 429) return true;
  const text = String(message || '').toLowerCase();
  return /(resource_exhausted|quota|rate.?limit|too many requests|exceeded your current|limit.*exceeded|insufficient.*quota|billing)/i.test(
    text
  );
}

function extractRetrySeconds(message = '') {
  const match = String(message || '').match(
    /(?:retry in|try again in)\s+([\d.]+)\s*(s|sec|second|m|min)/i
  );
  if (!match) return null;
  const num = parseFloat(match[1]);
  if (Number.isNaN(num)) return null;
  const unit = match[2].toLowerCase();
  return unit.startsWith('m') ? Math.ceil(num * 60) : Math.ceil(num);
}

async function callGemini(
  apiKey,
  { fieldType, label, currentValue, context },
  { forceRefreshModels = false } = {}
) {
  const formatInstruction =
    fieldType === 'bullets'
      ? 'Berikan tepat 3 poin keunggulan singkat dalam Bahasa Indonesia, dipisahkan baris baru (Enter) TANPA tanda bullet/strip/nomor di depan.'
      : fieldType === 'badge' || fieldType === 'highlight' || fieldType === 'button'
        ? 'Berikan 1 frasa singkat (2–5 kata) dalam Bahasa Indonesia, tanpa tanda kutip dan tanpa titik di akhir.'
        : fieldType === 'headline' || fieldType === 'title'
          ? 'Berikan 1 judul singkat yang menarik dan elegan (4–9 kata) dalam Bahasa Indonesia, tanpa tanda kutip.'
          : fieldType === 'short_description'
            ? 'Berikan 1–2 kalimat singkat (maksimal 25 kata) dalam Bahasa Indonesia yang hangat dan informatif, tanpa tanda kutip.'
            : 'Berikan 1 paragraf ringkas (2–3 kalimat, maksimal 45 kata) dalam Bahasa Indonesia yang hangat, islami, profesional, dan mudah dipahami, tanpa tanda kutip.';

  const prompt = [
    "Anda adalah copywriter resmi untuk website lembaga pendidikan Islam 'Sahabat Qur'an Depok' (program: Tahsin Anak-Anak & Dewasa, Pesantren Tahfizh, dan PKBM Paket A, B, C).",
    `Nama kolom form: ${label || fieldType}`,
    context ? `Konteks bagian/program: ${context}` : '',
    currentValue
      ? `Teks saat ini (jadikan inspirasi atau buat variasi yang lebih segar & berbeda): "${currentValue}"`
      : '',
    formatInstruction,
    'Jawab HANYA teks hasilnya saja, tanpa penjelasan pembuka atau penutup.',
  ]
    .filter(Boolean)
    .join('\n');

  const models = await getAvailableGeminiModels(apiKey, forceRefreshModels);
  const errors = [];
  let quotaExhausted = false;
  let quotaErrorMessage = '';
  let retryAfterSeconds = null;

  for (const model of models) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.85,
            maxOutputTokens: 1024,
          },
        }),
      }
    );

    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try {
        const errJson = await res.json();
        msg = errJson?.error?.message || msg;
      } catch {
        // Gunakan fallback HTTP status
      }

      if (isQuotaExceededError(res.status, msg)) {
        quotaExhausted = true;
        if (!quotaErrorMessage) quotaErrorMessage = msg;
        const retry = extractRetrySeconds(msg);
        if (retry && (!retryAfterSeconds || retry < retryAfterSeconds)) {
          retryAfterSeconds = retry;
        }
      }
      errors.push(`${model}: ${msg}`);
      continue;
    }

    const json = await res.json();
    const raw =
      json?.candidates?.[0]?.content?.parts
        ?.filter((p) => !p.thought && typeof p.text === 'string')
        .map((p) => p.text)
        .join('')
        .trim() || '';

    const usageMeta = json?.usageMetadata || null;
    const usage = usageMeta
      ? {
          promptTokens: Number(usageMeta.promptTokenCount || 0),
          outputTokens: Number(usageMeta.candidatesTokenCount || 0),
          totalTokens: Number(usageMeta.totalTokenCount || 0),
        }
      : null;

    if (raw) {
      return {
        text: raw.replace(/^["'`]+|["'`]+$/g, '').trim(),
        model,
        usage,
        quotaExhausted: false,
      };
    }
    errors.push(`${model}: respons kosong`);
  }

  return {
    text: '',
    quotaExhausted,
    retryAfterSeconds,
    error: quotaExhausted
      ? quotaErrorMessage || 'Kuota / token Gemini API telah habis.'
      : errors[0] || 'Tidak ada model Gemini yang tersedia.',
  };
}

export async function getGeminiConnectionStatus(
  { runLiveTest = false } = {},
  envApiKey = ''
) {
  const apiKey = (envApiKey || process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return {
      configured: false,
      connected: false,
      quotaStatus: 'unconfigured',
      quotaExhausted: false,
      message: 'GEMINI_API_KEY belum diisi di .env / Environment Variables.',
    };
  }

  if (!runLiveTest) {
    return {
      configured: true,
      connected: true,
      quotaStatus: 'unknown',
      quotaExhausted: false,
      message:
        'GEMINI_API_KEY terdeteksi di server. Klik "Tes Koneksi & Cek Token" untuk memastikan kuota token masih tersedia.',
    };
  }

  try {
    const ping = await callGemini(
      apiKey,
      {
        fieldType: 'badge',
        label: 'Tes Koneksi',
        context: 'Balas dengan dua kata: Koneksi Berhasil',
        currentValue: '',
      },
      { forceRefreshModels: true }
    );

    if (ping.text) {
      return {
        configured: true,
        connected: true,
        quotaStatus: 'ok',
        quotaExhausted: false,
        model: ping.model,
        sample: ping.text,
        usage: ping.usage,
        message: `Terhubung penuh ke Google Gemini (${ping.model}). Token / kuota masih tersedia.`,
      };
    }

    if (ping.quotaExhausted) {
      return {
        configured: true,
        connected: true,
        quotaStatus: 'exhausted',
        quotaExhausted: true,
        retryAfterSeconds: ping.retryAfterSeconds,
        message:
          ping.error ||
          'Token / kuota Gemini API habis (429 RESOURCE_EXHAUSTED).',
      };
    }

    return {
      configured: true,
      connected: false,
      quotaStatus: 'error',
      quotaExhausted: false,
      message:
        ping.error ||
        'API key terdeteksi, tetapi gagal menghubungi server Gemini.',
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      quotaStatus: 'error',
      quotaExhausted: false,
      message: err?.message || 'Gagal melakukan tes koneksi ke Gemini API.',
    };
  }
}

export async function generateFormContent(payload, envApiKey = '') {
  const apiKey = (envApiKey || process.env.GEMINI_API_KEY || '').trim();
  let quotaExhausted = false;
  let retryAfterSeconds = null;
  let quotaMessage = '';

  if (apiKey) {
    try {
      const aiRes = await callGemini(apiKey, payload);
      if (aiRes?.text) {
        return {
          text: aiRes.text,
          source: 'gemini',
          model: aiRes.model,
          usage: aiRes.usage,
          quotaExhausted: false,
        };
      }
      if (aiRes?.quotaExhausted) {
        quotaExhausted = true;
        retryAfterSeconds = aiRes.retryAfterSeconds || null;
        quotaMessage =
          aiRes.error || 'Token / kuota Gemini API habis (limit tercapai).';
      }
    } catch {
      // Fallback otomatis ke generator cerdas jika API error
    }
  }

  return {
    text: generateSmartFallback(payload),
    source: 'template',
    quotaExhausted,
    retryAfterSeconds,
    quotaMessage,
  };
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const runLiveTest = req.query?.test === '1';
    const status = await getGeminiConnectionStatus({ runLiveTest });
    return res.status(200).json(status);
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body =
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const result = await generateFormContent(body);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      error: error?.message || 'Gagal melakukan auto generate.',
    });
  }
}
