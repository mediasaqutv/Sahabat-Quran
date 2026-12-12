export const CONTACT_INFO = {
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '6282167003623',
  whatsappDisplay: import.meta.env.VITE_WHATSAPP_DISPLAY || '+62 821-6700-3623',
  email: 'sahabatqurandepok@gmail.com',
  address:
    'Bumi Sawangan Indah 2 Blok D2 No 90, RT.005/RW.010, Pengasinan, Kec. Sawangan, Kota Depok, Jawa Barat 16518',
  mapsEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3262.6653933635043!2d106.75777959999999!3d-6.4251375!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69e93d85d2df75%3A0x639a597bd8a7fd70!2sPesantren%20Sahabat%20Qur'an!5e1!3m2!1sid!2sid!4v1796378610522!5m2!1sid!2sid",
  mapsLinkUrl:
    "https://www.google.com/maps/search/?api=1&query=Pesantren+Sahabat+Qur'an+Sawangan+Depok",
  hours: 'Senin – Jumat, 08.00 – 16.00 WIB',
  hoursDetail: [
    { day: 'Senin – Jumat', time: '08.00 – 16.00 WIB' },
    { day: 'Sabtu', time: '08.00 – 12.00 WIB' },
    { day: 'Minggu & Libur', time: 'Tutup' },
  ],
  socials: [
    {
      name: 'Instagram',
      handle: '@saqu.or.id',
      href: 'https://instagram.com/saqu.or.id',
    },
    {
      name: 'YouTube',
      handle: "saqu tv",
      href: 'http://www.youtube.com/@saqutv2012',
    },
    {
      name: 'Facebook',
      handle: "saqu",
      href: 'https://facebook.com/saqu.or.id',
    },
    {
      name: 'TikTok',
      handle: '@saqu.or.id',
      href: 'https://www.tiktok.com/@saqu.or.id',
    },
  ],
};

export function getWhatsAppUrl(program) {
  const message = program
    ? `Assalamu'alaikum Admin Sahabat Qur'an, saya ingin mendaftar dan menanyakan informasi mengenai program ${program}.`
    : `Assalamu'alaikum Admin Sahabat Qur'an, saya ingin mendaftar dan berkonsultasi mengenai program pendidikan di Sahabat Qur'an.`;

  const cleanNumber = CONTACT_INFO.whatsappNumber.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
