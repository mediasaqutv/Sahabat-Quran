import {
  ArrowUpRight,
  BookOpen,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import Container from '@/components/common/Container';
import Button from '@/components/common/Button';
import ParallaxHeader from '@/components/parallax/ParallaxHeader';
import RevealOnScroll from '@/components/parallax/RevealOnScroll';
import { useSiteContent } from '@/context/ContentContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatWhatsAppDisplay } from '@/data/defaultContent';
import ctaBg from '@/assets/images/cta-bg.jpg';

export default function ContactPage() {
  useDocumentTitle('Kontak');
  const { content, getWhatsAppUrl } = useSiteContent();
  const { header, whatsappCard, info } = content.contact;

  return (
    <>
      <ParallaxHeader
        id="header-kontak"
        image={ctaBg}
        badge={header.badge}
        title={header.title}
        subtitle={header.subtitle}
      />

      <section className="bg-white py-20 sm:py-28">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Kolom Info Kontak */}
            <RevealOnScroll className="scroll-mt-24 space-y-5 lg:col-span-5">
              <div
                id="info-kontak"
                className="scroll-mt-24 rounded-2xl border border-[#D5EBD7] bg-[#F7FBF7] p-6"
              >
                <div className="flex items-center gap-3 text-[#37853F]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#37853F] to-[#4FC359] text-white">
                    <BookOpen size={16} />
                  </span>
                  <span className="text-sm font-bold">Layanan Program</span>
                </div>
                <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                  <li>• Tahsin Anak-Anak &amp; Dewasa</li>
                  <li>• Pesantren Tahfizh</li>
                  <li>• PKBM Paket A, B, dan C</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-[#D5EBD7] bg-[#F7FBF7] p-6">
                <div className="flex items-center gap-3 text-[#37853F]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#37853F] to-[#4FC359] text-white">
                    <Clock size={16} />
                  </span>
                  <span className="text-sm font-bold">Jam Layanan Admin</span>
                </div>
                <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                  {(info.hoursDetail || []).map((item, idx) => (
                    <li
                      key={item.day || idx}
                      className="flex items-center justify-between gap-4"
                    >
                      <span className="font-medium text-slate-700">
                        {item.day}
                      </span>
                      <span>{item.time}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#D5EBD7] bg-[#F7FBF7] p-6">
                <div className="flex items-center gap-3 text-[#37853F]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#37853F] to-[#4FC359] text-white">
                    <Mail size={16} />
                  </span>
                  <span className="text-sm font-bold">Email</span>
                </div>
                <p className="mt-3 text-sm text-slate-600">{info.email}</p>
              </div>

              <div className="rounded-2xl border border-[#D5EBD7] bg-[#F7FBF7] p-6">
                <div className="flex items-center gap-3 text-[#37853F]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#37853F] to-[#4FC359] text-white">
                    <MapPin size={16} />
                  </span>
                  <span className="text-sm font-bold">Lokasi Sekretariat</span>
                </div>
                <p className="mt-3 text-sm text-slate-600">{info.address}</p>
              </div>
            </RevealOnScroll>

            {/* Kolom Pendaftaran Langsung via WhatsApp */}
            <RevealOnScroll delay={100} className="lg:col-span-7">
              <div
                id="daftar-whatsapp"
                className="relative scroll-mt-24 overflow-hidden rounded-3xl border border-[#D5EBD7] bg-white p-7 shadow-xl shadow-[#37853F]/8 sm:p-10"
              >
                <span className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#37853F] via-[#4FC359] to-[#D0B566]" />

                <div className="inline-flex items-center gap-2 rounded-full border border-[#D0B566]/50 bg-[#FBF7EC] px-3.5 py-1 text-xs font-bold tracking-wider text-[#B39644] uppercase">
                  <MessageCircle size={14} className="text-[#37853F]" />
                  {whatsappCard.badge}
                </div>

                <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {whatsappCard.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {whatsappCard.description}{' '}
                  <span className="font-semibold text-[#37853F]">
                    {info.whatsappDisplay}
                  </span>
                  .
                </p>

                <div className="mt-7 space-y-3.5">
                  {(whatsappCard.programs || []).map((item, idx) => {
                    const displayPhone =
                      (item.whatsappDisplay || '').trim() ||
                      formatWhatsAppDisplay(item.whatsappNumber);

                    return (
                      <a
                        key={item.label || idx}
                        href={getWhatsAppUrl(item.label, item.whatsappNumber)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-4 rounded-2xl border border-[#D5EBD7] bg-[#F9FDF9] p-4 transition-all hover:border-[#4FC359] hover:bg-[#EEF8EF]/70 hover:shadow-md hover:shadow-[#37853F]/8"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 group-hover:text-[#37853F]">
                            Daftar {item.label}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600">
                            {item.detail}
                          </p>
                          {displayPhone && (
                            <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#37853F]">
                              <MessageCircle size={12} className="shrink-0" />
                              {displayPhone}
                            </p>
                          )}
                        </div>
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#37853F] to-[#4FC359] text-white shadow-sm transition-transform group-hover:scale-105">
                          <ArrowUpRight size={17} />
                        </span>
                      </a>
                    );
                  })}
                </div>

                <div className="mt-8 border-t border-[#EEF8EF] pt-7">
                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block w-full sm:w-auto"
                  >
                    <Button variant="primary" className="w-full sm:w-auto">
                      <MessageCircle size={17} />
                      {whatsappCard.buttonText}
                    </Button>
                  </a>
                </div>
              </div>
            </RevealOnScroll>
          </div>

          {/* Peta Lokasi Google Maps */}
          {info.mapsEmbedUrl && (
            <RevealOnScroll delay={120} className="mt-14">
              <div className="overflow-hidden rounded-3xl border border-[#D5EBD7] bg-white shadow-xl shadow-[#37853F]/8">
                <div className="flex flex-col justify-between gap-4 border-b border-[#EEF8EF] p-6 sm:flex-row sm:items-center sm:px-8">
                  <div>
                    <p className="text-[11px] font-bold tracking-[0.2em] text-[#B39644] uppercase">
                      Peta Lokasi
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-slate-900">
                      Pesantren Sahabat Qur&apos;an Depok
                    </h2>
                    <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {info.address}
                    </p>
                  </div>
                  {info.mapsLinkUrl && (
                    <a
                      href={info.mapsLinkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[#D5EBD7] bg-[#F7FBF7] px-4 py-2 text-xs font-semibold text-[#37853F] transition-colors hover:border-[#37853F] hover:bg-[#EEF8EF] sm:self-center"
                    >
                      Buka di Google Maps
                      <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>

                <div className="relative h-[360px] w-full bg-[#EEF8EF] sm:h-[440px]">
                  <iframe
                    title="Peta Lokasi Pesantren Sahabat Qur'an Depok"
                    src={info.mapsEmbedUrl}
                    className="h-full w-full border-0"
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              </div>
            </RevealOnScroll>
          )}
        </Container>
      </section>
    </>
  );
}
