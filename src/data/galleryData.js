import galleryTahsin from '@/assets/images/gallery-tahsin.jpg';
import galleryTahfizh from '@/assets/images/gallery-tahfizh.jpg';
import galleryPkbm from '@/assets/images/gallery-pkbm.jpg';
import galleryGarden from '@/assets/images/gallery-garden.jpg';
import pavilionBg from '@/assets/images/pavilion-bg.jpg';
import showcaseBg from '@/assets/images/showcase-bg.jpg';

export const GALLERY_CATEGORIES = [
  'Semua',
  'Tahsin',
  'Pesantren Tahfizh',
  'PKBM Paket A, B & C',
  'Lingkungan',
];

export const GALLERY_ITEMS = [
  {
    id: 'tahsin-pagi',
    category: 'Tahsin',
    title: 'Ruang Talaqqi & Tahsin Al-Qur’an',
    description:
      'Suasana ruang belajar tenang untuk perbaikan makharijul huruf dan tajwid kelas anak-anak maupun dewasa.',
    image: galleryTahsin,
  },
  {
    id: 'aula-tahfizh',
    category: 'Pesantren Tahfizh',
    title: 'Aula Halaqah & Setoran Tahfizh',
    description:
      'Tempat pelaksanaan halaqah ziyadah, muraja’ah harian, serta tasmi’ hafalan santri bersama musyrif.',
    image: galleryTahfizh,
  },
  {
    id: 'kelas-pkbm',
    category: 'PKBM Paket A, B & C',
    title: 'Ruang Kelas Kesetaraan PKBM',
    description:
      'Ruang belajar terang dan nyaman untuk kegiatan akademik warga belajar Paket A, Paket B, dan Paket C.',
    image: galleryPkbm,
  },
  {
    id: 'perpustakaan-studi',
    category: 'PKBM Paket A, B & C',
    title: 'Paviliun Literasi & Kajian',
    description:
      'Area membaca dan diskusi mandiri yang mendukung penguatan literasi serta wawasan keislaman peserta didik.',
    image: pavilionBg,
  },
  {
    id: 'taman-kampus',
    category: 'Lingkungan',
    title: 'Taman & Selasar Hijau Sahabat Qur’an',
    description:
      'Lingkungan asri yang bersih dan teduh agar santri merasa nyaman selama beraktivitas sehari-hari.',
    image: galleryGarden,
  },
  {
    id: 'halaman-utama',
    category: 'Lingkungan',
    title: 'Pelataran Teduh & Area Refleksi',
    description:
      'Ruang terbuka yang menenangkan untuk berkumpul, istirahat santri, serta kegiatan kebersamaan.',
    image: showcaseBg,
  },
];

/**
 * Isi properti `youtubeUrl` dengan link YouTube asli
 * (contoh: "https://youtu.be/VIDEO_ID" atau "https://www.youtube.com/watch?v=VIDEO_ID")
 * agar video langsung bisa diputar di halaman Gallery.
 */
export const GALLERY_VIDEOS = [
  {
    id: 'vid-profil-tahsin',
    category: 'Tahsin',
    title: 'Suasana Pembelajaran Tahsin Anak-Anak & Dewasa',
    description:
      'Cuplikan kegiatan talaqqi, perbaikan makharijul huruf, dan pembiasaan tilawah bersama pengajar Sahabat Qur’an.',
    duration: '03:45',
    youtubeUrl: '',
    thumbnail: galleryTahsin,
  },
  {
    id: 'vid-pesantren-tahfizh',
    category: 'Pesantren Tahfizh',
    title: 'Keseharian Santri & Halaqah Pesantren Tahfizh',
    description:
      'Melihat lebih dekat kegiatan setoran hafalan, muraja’ah harian, serta pembinaan adab di lingkungan pesantren.',
    duration: '05:12',
    youtubeUrl: '',
    thumbnail: galleryTahfizh,
  },
  {
    id: 'vid-pkbm-kesetaraan',
    category: 'PKBM Paket A, B & C',
    title: 'Mengenal Program Pendidikan Kesetaraan PKBM',
    description:
      'Penjelasan kurikulum terpadu Paket A, B, dan C yang mendukung santri tahfizh dan masyarakat umum.',
    duration: '04:20',
    youtubeUrl: '',
    thumbnail: galleryPkbm,
  },
];

export function extractYouTubeId(url = '') {
  if (!url) return '';
  const trimmed = url.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const parsed = new URL(
      trimmed.startsWith('http') ? trimmed : `https://${trimmed}`
    );
    const vParam = parsed.searchParams.get('v');
    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
      return vParam;
    }

    const segments = parsed.pathname.split('/').filter(Boolean);
    if (parsed.hostname.includes('youtu.be') && segments[0]) {
      const id = segments[0].slice(0, 11);
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
    }

    const markerIdx = segments.findIndex((seg) =>
      ['live', 'embed', 'shorts', 'v'].includes(seg)
    );
    if (markerIdx !== -1 && segments[markerIdx + 1]) {
      const id = segments[markerIdx + 1].slice(0, 11);
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
    }
  } catch {
    // Fallback ke regex jika URL tidak standar
  }

  const match = trimmed.match(
    /(?:v=|youtu\.be\/|\/live\/|\/embed\/|\/shorts\/)([a-zA-Z0-9_-]{11})/
  );
  return match?.[1] || '';
}

export function getYouTubeWatchUrl(url = '', fallbackUrl = 'https://youtube.com') {
  const trimmed = (url || '').trim();
  if (!trimmed) return fallbackUrl;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const id = extractYouTubeId(trimmed);
  return id ? `https://www.youtube.com/watch?v=${id}` : `https://${trimmed}`;
}

export function getYouTubeThumbnailUrl(url = '', fallbackThumb = '') {
  const id = extractYouTubeId(url);
  if (id) return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  return fallbackThumb;
}

const metaCache = new Map();

export async function fetchYouTubeMetaClient(url = '') {
  const id = extractYouTubeId(url);
  if (!id) return null;

  if (metaCache.has(id)) return metaCache.get(id);

  try {
    const response = await fetch(
      `/api/youtube-meta?id=${encodeURIComponent(id)}`
    );
    if (!response.ok) return null;
    const data = await response.json();
    if (data && !data.error) {
      metaCache.set(id, data);
      return data;
    }
    return null;
  } catch {
    return null;
  }
}
