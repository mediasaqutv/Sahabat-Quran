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
import { CONTACT_INFO, getWhatsAppUrl } from '@/data/contact';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import ctaBg from '@/assets/images/cta-bg.jpg';

const WHATSAPP_PROGRAMS = [
  {
    label: 'Tahsin Anak-Anak & Dewasa',
    detail: 'Info jadwal kelas anak, kelas dewasa & pemetaan bacaan',
  },
  {
    label: 'Pesantren Tahfizh',
    detail: 'Info kuota santri, syarat masuk & kegiatan pesantren',
  },
  {
    label: 'PKBM Paket A, B & C',
    detail: 'Info kesetaraan setara SD, SMP & SMA beserta berkas pendaftaran',
  },
];

export default function ContactPage() {
  useDocumentTitle('Kontak');

  return (
    <>
      <ParallaxHeader
        id="header-kontak"
        image={ctaBg}
        badge="Kontak Sahabat Qur'an"
        title="Hubungi & Daftar Langsung via WhatsApp"
        subtitle="Pendaftaran dan konsultasi program Tahsin Anak-Anak & Dewasa, Pesantren Tahfizh, serta PKBM Paket A, B, dan C dilayani langsung oleh admin WhatsApp Sahabat Qur'an."
      />

      <section className="bg-white py-20 sm:py-28">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Kolom Info Kontak */}
            <RevealOnScroll className="scroll-mt-24 space-y-5 lg:col-span-5">
              <div id="info-kontak" className="scroll-mt-24 rounded-2xl border border-[#D5EBD7] bg-[#F7FBF7] p-6">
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
                  {CONTACT_INFO.hoursDetail.map((item) => (
                    <li
                      key={item.day}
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
                <p className="mt-3 text-sm text-slate-600">
                  {CONTACT_INFO.email}
                </p>
              </div>

              <div className="rounded-2xl border border-[#D5EBD7] bg-[#F7FBF7] p-6">
                <div className="flex items-center gap-3 text-[#37853F]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#37853F] to-[#4FC359] text-white">
                    <MapPin size={16} />
                  </span>
                  <span className="text-sm font-bold">Lokasi Sekretariat</span>
                </div>
                <p className="mt-3 text-sm text-slate-600">
                  {CONTACT_INFO.address}
                </p>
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
                  Pendaftaran via WhatsApp
                </div>

                <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Hubungi Admin Sahabat Qur&apos;an di WhatsApp
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Pilih program di bawah ini untuk langsung membuka chat
                  WhatsApp dengan pesan otomatis, atau hubungi admin kami secara
                  langsung di{' '}
                  <span className="font-semibold text-[#37853F]">
                    {CONTACT_INFO.whatsappDisplay}
                  </span>
                  .
                </p>

                <div className="mt-7 space-y-3.5">
                  {WHATSAPP_PROGRAMS.map((item) => (
                    <a
                      key={item.label}
                      href={getWhatsAppUrl(item.label)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-4 rounded-2xl border border-[#D5EBD7] bg-[#F9FDF9] p-4 transition-all hover:border-[#4FC359] hover:bg-[#EEF8EF]/70 hover:shadow-md hover:shadow-[#37853F]/8"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900 group-hover:text-[#37853F]">
                          Daftar {item.label}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {item.detail}
                        </p>
                      </div>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#37853F] to-[#4FC359] text-white shadow-sm transition-transform group-hover:scale-105">
                        <ArrowUpRight size={17} />
                      </span>
                    </a>
                  ))}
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
                      Chat WhatsApp Admin Sekarang
                    </Button>
                  </a>
                </div>
              </div>
            </RevealOnScroll>
          </div>

          {/* Peta Lokasi Google Maps */}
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
                    {CONTACT_INFO.address}
                  </p>
                </div>
                <a
                  href={CONTACT_INFO.mapsLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[#D5EBD7] bg-[#F7FBF7] px-4 py-2 text-xs font-semibold text-[#37853F] transition-colors hover:border-[#37853F] hover:bg-[#EEF8EF] sm:self-center"
                >
                  Buka di Google Maps
                  <ArrowUpRight size={14} />
                </a>
              </div>

              <div className="relative h-[360px] w-full bg-[#EEF8EF] sm:h-[440px]">
                <iframe
                  title="Peta Lokasi Pesantren Sahabat Qur'an Depok"
                  src={CONTACT_INFO.mapsEmbedUrl}
                  className="h-full w-full border-0"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>
          </RevealOnScroll>
        </Container>
      </section>
    </>
  );
}
