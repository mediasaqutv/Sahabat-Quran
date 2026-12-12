import slide1 from '@/assets/images/hero/slide-1.jpg';
import slide2 from '@/assets/images/hero/slide-2.jpg';
import slide3 from '@/assets/images/hero/slide-3.jpg';
import slide4 from '@/assets/images/hero/slide-4.jpg';
import {
  FEATURE_ITEMS,
  JOURNEY_STEPS,
  PROGRAM_DETAILS,
  SHOWCASE_STATS,
} from '@/data/homeContent';
import {
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  GALLERY_VIDEOS,
} from '@/data/galleryData';
import { CONTACT_INFO } from '@/data/contact';

export const DEFAULT_SITE_CONTENT = {
  home: {
    hero: {
      badge: 'Lembaga Pendidikan Al-Qur’an & Kesetaraan',
      titlePrefix: 'Membentuk Generasi Qur’ani Bersama',
      titleHighlight: "Sahabat Qur'an",
      subtitle:
        'Menghadirkan pendidikan terpadu mulai dari Tahsin Anak-Anak & Dewasa, Pesantren Tahfizh, hingga PKBM Paket A, B, dan C dalam lingkungan yang hangat, terarah, dan beradab.',
      primaryButtonText: 'Lihat Program Unggulan',
      whatsappButtonText: 'Chat Admin',
      slides: [
        { id: 'slide-1', label: "Santri Sahabat Qur'an", image: slide1 },
        { id: 'slide-2', label: 'Tahsin Anak & Dewasa', image: slide2 },
        { id: 'slide-3', label: 'Pesantren Tahfizh', image: slide3 },
        { id: 'slide-4', label: 'PKBM Paket A, B & C', image: slide4 },
      ],
    },
    features: {
      eyebrow: "Program Pendidikan Sahabat Qur'an",
      title: 'Tiga Pilar Pendidikan Terpadu untuk Semua Usia',
      description:
        'Dirancang untuk menemani perjalanan belajar Al-Qur’an sekaligus memenuhi kebutuhan pendidikan kesetaraan resmi secara selaras.',
      items: FEATURE_ITEMS,
    },
    showcase: {
      badge: 'Pendidikan Terpadu',
      titlePrefix: 'Menyatukan Al-Qur’an,',
      titleHighlight: 'adab mulia,',
      titleSuffix: 'dan kesetaraan resmi',
      description:
        "Di Sahabat Qur'an, santri maupun peserta didik tidak perlu memilih antara mendalami bacaan dan hafalan Al-Qur’an atau menuntaskan jenjang pendidikan formal. Program Tahsin, Pesantren Tahfizh, dan PKBM Paket A, B, serta C kami rancang agar berjalan beriringan.",
      buttonText: 'Eksplorasi Semua Program',
      statsTitle: "Ringkasan Program Sahabat Qur'an",
      stats: SHOWCASE_STATS,
    },
    journey: {
      eyebrow: 'Alur Pendaftaran & Belajar',
      title: "Langkah mudah bergabung bersama keluarga besar Sahabat Qur'an",
      description:
        'Setiap peserta—baik kelas Tahsin anak & dewasa, santri Pesantren Tahfizh, maupun warga belajar PKBM Paket A, B, dan C—didampingi sejak pendaftaran hingga evaluasi hasil belajar.',
      steps: JOURNEY_STEPS,
    },
    galleryPreview: {
      eyebrow: 'Galeri Kegiatan',
      title: "Suasana Belajar & Kebersamaan di Sahabat Qur'an",
      description:
        'Intip potret kegiatan Tahsin, Pesantren Tahfizh, dan PKBM bersama para santri serta pengajar di lingkungan yang hangat dan beradab.',
      buttonText: 'Lihat Semua Galeri',
      bottomPrompt:
        'Ingin melihat dokumentasi lengkap per kategori dan video kegiatan?',
      bottomButtonText: 'Jelajahi Halaman Galeri',
    },
    cta: {
      badge: 'Pendaftaran Santri & Peserta Didik',
      titlePrefix: 'Mulai langkah kebaikan bersama',
      titleHighlight: "Sahabat Qur'an",
      titleSuffix: 'hari ini',
      description:
        'Hubungi kami untuk informasi jadwal kelas Tahsin Anak & Dewasa, pendaftaran Pesantren Tahfizh, maupun persyaratan PKBM Paket A, B, dan C.',
      whatsappButtonText: 'Chat Admin',
      secondaryButtonText: 'Lihat Detail Program',
    },
  },
  programs: {
    header: {
      badge: "Program Pendidikan Sahabat Qur'an",
      title: 'Tahsin, Pesantren Tahfizh & PKBM Paket A, B, C',
      subtitle:
        'Program pembelajaran terpadu untuk anak-anak, remaja, santri mukim, hingga masyarakat umum dengan bimbingan terarah.',
    },
    items: PROGRAM_DETAILS,
  },
  gallery: {
    header: {
      badge: "Gallery Sahabat Qur'an",
      title: 'Gallery Kegiatan & Lingkungan Belajar',
      subtitle:
        'Dokumentasi suasana pembelajaran Tahsin Anak-Anak & Dewasa, Pesantren Tahfizh, PKBM Paket A, B, dan C, serta lingkungan belajar yang asri dan menenangkan.',
    },
    categories: GALLERY_CATEGORIES,
    photos: GALLERY_ITEMS,
    youtubeSection: {
      eyebrow: 'Channel YouTube',
      title: 'Galeri Video & Dokumentasi YouTube',
      description:
        "Saksikan video kegiatan belajar Tahsin, halaqah Pesantren Tahfizh, serta informasi program PKBM Paket A, B, dan C Sahabat Qur'an.",
      buttonText: 'Kunjungi YouTube Kami',
    },
    videos: GALLERY_VIDEOS,
  },
  about: {
    header: {
      badge: "Tentang Sahabat Qur'an",
      title: "Mengenal Visi & Peran Pendidikan Sahabat Qur'an",
      subtitle:
        "Sahabat Qur'an hadir memadukan pembinaan Al-Qur’an bagi segala usia dengan pendidikan kesetaraan resmi dalam satu ekosistem belajar yang harmonis.",
    },
    values: [
      {
        title: "Visi Sahabat Qur'an",
        description:
          'Melahirkan generasi yang mencintai Al-Qur’an, fasih membaca dan menjaganya, berakhlak mulia, serta memiliki kesiapan akademik untuk berkontribusi di tengah masyarakat.',
      },
      {
        title: 'Misi Pendidikan',
        description:
          'Menyelenggarakan kelas Tahsin Anak-Anak & Dewasa yang ramah pemula, membina santri melalui Pesantren Tahfizh yang terstruktur, serta menyediakan akses pendidikan kesetaraan PKBM Paket A, B, dan C.',
      },
      {
        title: 'Nilai & Pendekatan',
        description:
          'Mengutamakan keteladanan adab, pembelajaran yang bertahap dan sabar, komunikasi terbuka bersama wali santri, serta lingkungan belajar yang bersih dan menenangkan.',
      },
    ],
  },
  contact: {
    header: {
      badge: "Kontak Sahabat Qur'an",
      title: 'Hubungi & Daftar Langsung via WhatsApp',
      subtitle:
        "Pendaftaran dan konsultasi program Tahsin Anak-Anak & Dewasa, Pesantren Tahfizh, serta PKBM Paket A, B, dan C dilayani langsung oleh admin WhatsApp Sahabat Qur'an.",
    },
    whatsappCard: {
      badge: 'Pendaftaran via WhatsApp',
      title: "Hubungi Admin Sahabat Qur'an di WhatsApp",
      description:
        'Pilih program di bawah ini untuk langsung membuka chat WhatsApp dengan pesan otomatis, atau hubungi admin kami secara langsung di',
      buttonText: 'Chat WhatsApp Admin Sekarang',
      programs: [
        {
          label: 'Tahsin Anak-Anak & Dewasa',
          detail: 'Info jadwal kelas anak, kelas dewasa & pemetaan bacaan',
          whatsappNumber: '',
          whatsappDisplay: '',
        },
        {
          label: 'Pesantren Tahfizh',
          detail: 'Info kuota santri, syarat masuk & kegiatan pesantren',
          whatsappNumber: '',
          whatsappDisplay: '',
        },
        {
          label: 'PKBM Paket A, B & C',
          detail:
            'Info kesetaraan setara SD, SMP & SMA beserta berkas pendaftaran',
          whatsappNumber: '',
          whatsappDisplay: '',
        },
      ],
    },
    footerDescription:
      'Lembaga pendidikan Al-Qur’an dan kesetaraan yang menaungi Tahsin Anak-Anak & Dewasa, Pesantren Tahfizh, serta PKBM Paket A, B, dan C.',
    info: {
      whatsappNumber: CONTACT_INFO.whatsappNumber,
      whatsappDisplay: CONTACT_INFO.whatsappDisplay,
      email: CONTACT_INFO.email,
      address: CONTACT_INFO.address,
      mapsEmbedUrl: CONTACT_INFO.mapsEmbedUrl,
      mapsLinkUrl: CONTACT_INFO.mapsLinkUrl,
      hours: CONTACT_INFO.hours,
      hoursDetail: CONTACT_INFO.hoursDetail,
      socials: CONTACT_INFO.socials,
    },
  },
};

export function normalizeWhatsAppNumber(rawNumber = '') {
  const digits = String(rawNumber || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function formatWhatsAppDisplay(rawNumber = '') {
  const normalized = normalizeWhatsAppNumber(rawNumber);
  if (!normalized) return '';
  if (normalized.startsWith('62') && normalized.length >= 10) {
    const rest = normalized.slice(2);
    const p1 = rest.slice(0, 3);
    const p2 = rest.slice(3, 7);
    const p3 = rest.slice(7);
    return `+62 ${p1}-${p2}${p3 ? `-${p3}` : ''}`;
  }
  return `+${normalized}`;
}

export function buildWhatsAppLink(whatsappNumber, program) {
  const message = program
    ? `Assalamu'alaikum Admin Sahabat Qur'an, saya ingin mendaftar dan menanyakan informasi mengenai program ${program}.`
    : `Assalamu'alaikum Admin Sahabat Qur'an, saya ingin mendaftar dan berkonsultasi mengenai program pendidikan di Sahabat Qur'an.`;

  const cleanNumber =
    normalizeWhatsAppNumber(whatsappNumber) || '6282167003623';
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
