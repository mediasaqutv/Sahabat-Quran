export const FEATURE_ITEMS = [
  {
    id: 'tahsin',
    tag: '01 / Program Al-Qur’an',
    title: 'Tahsin Anak-Anak & Dewasa',
    description:
      'Pembelajaran membaca Al-Qur’an secara bertahap mulai dari pengenalan huruf hijaiyah, makharijul huruf, hingga kaidah tajwid yang tartil bagi anak maupun dewasa.',
    highlights: [
      'Kelas terpisah untuk Anak-Anak & Dewasa',
      'Koreksi makhraj, sifat huruf & tajwid langsung',
      'Metode ramah pemula dengan jadwal fleksibel',
    ],
    href: '/program#tahsin',
    parallaxSpeed: 0.05,
  },
  {
    id: 'tahfizh',
    tag: '02 / Program Mondok',
    title: 'Pesantren Tahfizh',
    description:
      'Program pembinaan hafalan Al-Qur’an intensif yang memadukan setoran hafalan, muraja’ah terstruktur, serta pembentukan adab dan akhlak islami dalam lingkungan kondusif.',
    highlights: [
      'Target setoran & muraja’ah harian terukur',
      'Bimbingan musyrif dan ustadz berpengalaman',
      'Pembinaan adab, ibadah & kemandirian santri',
    ],
    href: '/program#tahfizh',
    parallaxSpeed: -0.05,
  },
  {
    id: 'pkbm',
    tag: '03 / Pendidikan Kesetaraan',
    title: 'PKBM Paket A, B & C',
    description:
      'Pusat Kegiatan Belajar Masyarakat jenjang kesetaraan resmi setara SD (Paket A), SMP (Paket B), dan SMA (Paket C) yang selaras dengan pendidikan karakter Qur’ani.',
    highlights: [
      'Jenjang Paket A (SD), Paket B (SMP) & Paket C (SMA)',
      'Terintegrasi untuk santri tahfizh maupun umum',
      'Pembelajaran adaptif & ijazah kesetaraan resmi',
    ],
    href: '/program#pkbm',
    parallaxSpeed: 0.07,
  },
];

export const SHOWCASE_STATS = [
  { value: '3 Pilar', label: 'Tahsin, Tahfizh & PKBM' },
  { value: 'Semua Usia', label: 'Anak-Anak hingga Dewasa' },
  { value: 'A, B & C', label: 'Kesetaraan Setara SD–SMA' },
];

export const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Konsultasi & Pemilihan Program',
    description:
      "Hubungi tim Sahabat Qur'an untuk menentukan program yang paling sesuai: Tahsin Anak-Anak & Dewasa, Pesantren Tahfizh, atau PKBM Paket A, B, dan C.",
  },
  {
    step: '02',
    title: 'Pemetaan Kemampuan Awal',
    description:
      'Peserta Tahsin dan calon santri Tahfizh mengikuti pemetaan bacaan agar penempatan kelas dan target belajar berjalan sesuai kemampuan masing-masing.',
  },
  {
    step: '03',
    title: 'Pembelajaran Terbimbing & Terjadwal',
    description:
      'Mengikuti kegiatan belajar rutin bersama pengajar dan musyrif dengan pendampingan personal, pembinaan adab, serta catatan perkembangan berkala.',
  },
];

export const PROGRAM_DETAILS = [
  {
    id: 'tahsin',
    queryValue: 'Tahsin Anak-Anak & Dewasa',
    badge: 'Program 01',
    title: 'Tahsin Anak-Anak & Dewasa',
    subtitle:
      'Memperbaiki dan memperindah bacaan Al-Qur’an dari dasar hingga lancar serta sesuai kaidah tajwid.',
    description:
      "Program Tahsin Sahabat Qur'an dirancang dengan pendekatan bertahap dan penuh kesabaran. Kelas anak-anak dikemas secara interaktif untuk menumbuhkan kecintaan pada Al-Qur’an sejak dini, sedangkan kelas dewasa terbuka mulai dari tingkat dasar hingga lanjutan bagi pelajar, pekerja, maupun orang tua.",
    tracks: [
      {
        name: 'Kelas Tahsin Anak-Anak',
        detail:
          'Pengenalan huruf hijaiyah, harakat, makharijul huruf dasar, hafalan surat pendek, dan pembiasaan adab membaca Al-Qur’an.',
      },
      {
        name: 'Kelas Tahsin Dewasa',
        detail:
          'Perbaikan bacaan dari nol atau lanjutan, talaqqi langsung bersama pengajar, pendalaman hukum tajwid, dan praktik kelancaran tilawah.',
      },
    ],
    benefits: [
      'Kelompok belajar kecil agar setiap peserta mendapat koreksi bacaan',
      'Penempatan level berdasarkan kemampuan awal (Pra-Tahsin hingga Lanjutan)',
      'Evaluasi perkembangan bacaan secara berkala',
    ],
  },
  {
    id: 'tahfizh',
    queryValue: 'Pesantren Tahfizh',
    badge: 'Program 02',
    title: 'Pesantren Tahfizh',
    subtitle:
      'Mencetak generasi penghafal Al-Qur’an yang mutqin, beradab mulia, dan berwawasan luas.',
    description:
      "Pesantren Tahfizh Sahabat Qur'an menghadirkan suasana belajar yang tenang dan terarah untuk menemani santri menjaga hafalan Al-Qur’an. Selain ziyadah (menambah hafalan baru), santri dibiasakan menjaga kualitas bacaan melalui muraja’ah rutin serta pembinaan akhlak harian.",
    tracks: [
      {
        name: 'Halaqah Ziyadah & Muraja’ah',
        detail:
          'Setoran hafalan harian yang terjadwal, penguatan hafalan lama (tasmi’), dan pemantapan tajwid bersama musyrif.',
      },
      {
        name: 'Pembinaan Adab & Kepesantrenan',
        detail:
          'Pembiasaan ibadah berjamaah, kajian akhlak, adab penuntut ilmu, serta kegiatan pengembangan kemandirian santri.',
      },
    ],
    benefits: [
      'Lingkungan pesantren yang kondusif, hangat, dan terjaga',
      "Dapat dipadukan langsung dengan pendidikan kesetaraan PKBM Sahabat Qur'an",
      'Laporan perkembangan hafalan dan pembinaan karakter untuk wali santri',
    ],
  },
  {
    id: 'pkbm',
    queryValue: 'PKBM Paket A, B & C',
    badge: 'Program 03',
    title: 'PKBM Paket A, B & C',
    subtitle:
      'Pendidikan kesetaraan resmi setara SD, SMP, dan SMA yang fleksibel serta berkarakter Qur’ani.',
    description:
      "Pusat Kegiatan Belajar Masyarakat (PKBM) Sahabat Qur'an membuka kesempatan belajar yang terstruktur bagi santri tahfizh, siswa homeschooling, maupun masyarakat umum agar tetap memperoleh pendidikan formal kesetaraan yang diakui untuk melanjutkan studi atau dunia kerja.",
    tracks: [
      {
        name: 'Paket A (Setara SD) & Paket B (Setara SMP)',
        detail:
          'Pendampingan literasi, numerasi, mata pelajaran pokok kurikulum nasional, serta pembinaan karakter dan keterampilan dasar.',
      },
      {
        name: 'Paket C (Setara SMA)',
        detail:
          'Pembelajaran jenjang menengah atas yang fleksibel untuk persiapan kelulusan, perguruan tinggi, maupun kemandirian kerja.',
      },
    ],
    benefits: [
      'Kurikulum kesetaraan terstruktur dengan jadwal yang selaras bersama program mengaji',
      'Pendampingan tutor yang komunikatif dan suportif',
      'Ijazah kesetaraan resmi yang dapat digunakan untuk melanjutkan pendidikan ke jenjang berikutnya',
    ],
  },
];
