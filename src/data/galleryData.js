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
