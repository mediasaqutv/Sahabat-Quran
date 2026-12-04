export const CONTACT_INFO = {
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '6281234567890',
  whatsappDisplay: import.meta.env.VITE_WHATSAPP_DISPLAY || '+62 812-3456-7890',
  email: 'halo@saqu.id',
  address:
    'Jl. Cendekia Qur’ani No. 12, Kec. Sukajadi, Kota Bandung, Jawa Barat 40162',
  hours: 'Senin – Sabtu, 08.00 – 16.00 WIB',
  hoursDetail: [
    { day: 'Senin – Jumat', time: '08.00 – 16.00 WIB' },
    { day: 'Sabtu', time: '08.00 – 13.00 WIB' },
    { day: 'Minggu & Libur', time: 'Tutup' },
  ],
  socials: [
    {
      name: 'Instagram',
      handle: '@saqu.or.id',
      href: 'https://instagram.com',
    },
    {
      name: 'YouTube',
      handle: "Saqu tv",
      href: 'https://youtube.com',
    },
    {
      name: 'Facebook',
      handle: "Saqu",
      href: 'https://facebook.com',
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
