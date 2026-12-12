import {
  Clock,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Youtube,
} from 'lucide-react';
import { TransitionLink as Link } from '@/components/common/TransitionLink';
import Container from '@/components/common/Container';
import { NAV_LINKS } from '@/data/navigation';
import { CONTACT_INFO } from '@/data/contact';
import { useSiteContent } from '@/context/ContentContext';
import logoSaqu from '@/assets/images/logo-saqu.jpg';

function TikTokIcon({ size = 17, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

const SOCIAL_ICONS = {
  Instagram,
  YouTube: Youtube,
  Facebook,
  TikTok: TikTokIcon,
};

export default function Footer() {
  const year = new Date().getFullYear();
  const { content, getWhatsAppUrl } = useSiteContent();
  const contactInfo = content.contact.info;
  const footerDesc = content.contact.footerDescription;

  // Pastikan sosial media baru (seperti TikTok) tetap muncul walau data Supabase lama belum menyimpannya
  const savedSocials = contactInfo.socials || [];
  const mergedSocials = [
    ...savedSocials,
    ...CONTACT_INFO.socials.filter(
      (def) =>
        !savedSocials.some(
          (item) =>
            String(item?.name || '').toLowerCase() === def.name.toLowerCase()
        )
    ),
  ];

  return (
    <footer className="border-t border-[#D0B566]/40 bg-gradient-to-br from-[#235B29] via-[#37853F] to-[#4FC359] text-white">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Social Media */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-4">
              <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/85 bg-white p-0.5 shadow-lg shadow-black/20">
                <img
                  src={logoSaqu}
                  alt="Logo Sahabat Qur'an"
                  className="h-full w-full rounded-full object-cover"
                />
              </span>
              <span className="text-xl font-bold tracking-tight text-white">
                Sahabat Qur&apos;an
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/85">
              {footerDesc}
            </p>

            <div className="mt-6">
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#D0B566] uppercase">
                Media Sosial
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {mergedSocials.map((social, idx) => {
                  const Icon = SOCIAL_ICONS[social.name] || Instagram;
                  return (
                    <a
                      key={social.name || idx}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.name}
                      title={`${social.name} (${social.handle})`}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-[#D0B566] hover:bg-[#D0B566] hover:text-[#1D3B1F]"
                    >
                      <Icon size={17} />
                    </a>
                  );
                })}
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  title={`WhatsApp (${contactInfo.whatsappDisplay})`}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-[#D0B566] hover:bg-[#D0B566] hover:text-[#1D3B1F]"
                >
                  <MessageCircle size={17} />
                </a>
              </div>
            </div>
          </div>

          {/* Lokasi */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold tracking-[0.2em] text-[#D0B566] uppercase">
              Lokasi
            </h3>
            <div className="mt-4 flex items-start gap-3 text-sm leading-relaxed text-white/90">
              <MapPin
                size={18}
                className="mt-0.5 shrink-0 text-[#D0B566]"
              />
              <p>{contactInfo.address}</p>
            </div>
            {contactInfo.mapsEmbedUrl && (
              <div className="mt-4 overflow-hidden rounded-xl border border-white/25 bg-white/10 shadow-md">
                <iframe
                  title="Peta Lokasi Pesantren Sahabat Qur'an"
                  src={contactInfo.mapsEmbedUrl}
                  className="h-32 w-full border-0"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            )}
          </div>

          {/* Kontak */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold tracking-[0.2em] text-[#D0B566] uppercase">
              Kontak
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/90">
              <li>
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 transition-colors hover:text-[#D0B566]"
                >
                  <MessageCircle
                    size={17}
                    className="shrink-0 text-[#D0B566]"
                  />
                  <span>{contactInfo.whatsappDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="inline-flex items-center gap-3 transition-colors hover:text-[#D0B566]"
                >
                  <Mail size={17} className="shrink-0 text-[#D0B566]" />
                  <span>{contactInfo.email}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Jam Layanan */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold tracking-[0.2em] text-[#D0B566] uppercase">
              Jam Layanan
            </h3>
            <div className="mt-4 space-y-2.5 text-sm text-white/90">
              {(contactInfo.hoursDetail || []).map((item, idx) => (
                <div key={item.day || idx} className="flex items-start gap-2.5">
                  <Clock
                    size={15}
                    className="mt-1 shrink-0 text-[#D0B566]"
                  />
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {item.day}
                    </p>
                    <p className="text-xs text-white/80">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 sm:flex-row">
          <p className="text-xs text-white/80">
            &copy; {year} Sahabat Qur&apos;an. All rights reserved.
          </p>

          <nav className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-white/85">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="transition-colors hover:text-[#D0B566]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </Container>
    </footer>
  );
}
