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

async function callGemini(apiKey, { fieldType, label, currentValue, context }) {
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

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  for (const model of models) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.85,
            maxOutputTokens: 240,
          },
        }),
      }
    );

    if (!res.ok) continue;
    const json = await res.json();
    const raw =
      json?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || '';

    if (raw) {
      return raw.replace(/^["'`]+|["'`]+$/g, '').trim();
    }
  }

  return '';
}

export async function generateFormContent(payload, envApiKey = '') {
  const apiKey = (envApiKey || process.env.GEMINI_API_KEY || '').trim();

  if (apiKey) {
    try {
      const aiText = await callGemini(apiKey, payload);
      if (aiText) {
        return { text: aiText, source: 'gemini' };
      }
    } catch {
      // Fallback otomatis ke generator cerdas jika API error
    }
  }

  return {
    text: generateSmartFallback(payload),
    source: 'template',
  };
}

export default async function handler(req, res) {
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
