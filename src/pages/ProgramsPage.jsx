import {
  BookMarked,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  MessageCircle,
} from 'lucide-react';
import Container from '@/components/common/Container';
import Button from '@/components/common/Button';
import ParallaxHeader from '@/components/parallax/ParallaxHeader';
import RevealOnScroll from '@/components/parallax/RevealOnScroll';
import CtaSection from '@/components/sections/CtaSection';
import { PROGRAM_DETAILS } from '@/data/homeContent';
import { getWhatsAppUrl } from '@/data/contact';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import pavilionBg from '@/assets/images/pavilion-bg.jpg';

const ICONS = {
  tahsin: BookOpen,
  tahfizh: BookMarked,
  pkbm: GraduationCap,
};

export default function ProgramsPage() {
  useDocumentTitle('Program Pendidikan');

  return (
    <>
      <ParallaxHeader
        id="header-program"
        image={pavilionBg}
        badge="Program Pendidikan Sahabat Qur'an"
        title="Tahsin, Pesantren Tahfizh & PKBM Paket A, B, C"
        subtitle="Program pembelajaran terpadu untuk anak-anak, remaja, santri mukim, hingga masyarakat umum dengan bimbingan terarah."
      />

      {/* Quick Anchor Bar */}
      <div className="border-b border-[#D5EBD7] bg-[#F7FBF7] py-4">
        <Container className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Lompat ke:
          </span>
          {PROGRAM_DETAILS.map((program) => (
            <a
              key={program.id}
              href={`#${program.id}`}
              className="rounded-full border border-[#D5EBD7] bg-white px-4 py-1.5 text-xs font-semibold text-[#37853F] transition-colors hover:border-[#37853F] hover:bg-[#EEF8EF]"
            >
              {program.title}
            </a>
          ))}
        </Container>
      </div>

      {/* Program Detail Sections */}
      <div className="divide-y divide-[#EEF8EF] bg-white">
        {PROGRAM_DETAILS.map((program, idx) => {
          const Icon = ICONS[program.id] || BookOpen;
          const isEven = idx % 2 === 1;

          return (
            <section
              key={program.id}
              id={program.id}
              className={`scroll-mt-24 py-20 sm:py-24 ${
                isEven ? 'bg-[#F8FCF8]' : 'bg-white'
              }`}
            >
              <Container>
                <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
                  <RevealOnScroll className="lg:col-span-5">
                    <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D0B566]/50 bg-[#FBF7EC] px-3.5 py-1 text-xs font-bold tracking-wider text-[#B39644] uppercase">
                      <Icon size={14} className="text-[#37853F]" />
                      {program.badge}
                    </div>
                    <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                      {program.title}
                    </h2>
                    <p className="mt-3 text-base font-medium text-[#37853F]">
                      {program.subtitle}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                      {program.description}
                    </p>

                    <div className="mt-7">
                      <a
                        href={getWhatsAppUrl(program.queryValue)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="primary">
                          <MessageCircle size={16} />
                          Chat Admin
                        </Button>
                      </a>
                    </div>
                  </RevealOnScroll>

                  <RevealOnScroll delay={100} className="space-y-6 lg:col-span-7">
                    <div className="grid gap-5 sm:grid-cols-2">
                      {program.tracks.map((track) => (
                        <div
                          key={track.name}
                          className="relative overflow-hidden rounded-2xl border border-[#D5EBD7] bg-white p-6 shadow-sm"
                        >
                          <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#37853F] to-[#4FC359]" />
                          <h3 className="text-base font-bold text-slate-900">
                            {track.name}
                          </h3>
                          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                            {track.detail}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-2xl border border-[#D0B566]/40 bg-[#FBF7EC]/70 p-6">
                      <p className="text-xs font-bold tracking-[0.18em] text-[#B39644] uppercase">
                        Keunggulan Program
                      </p>
                      <ul className="mt-4 space-y-2.5">
                        {program.benefits.map((benefit) => (
                          <li
                            key={benefit}
                            className="flex items-start gap-2.5 text-sm text-slate-700"
                          >
                            <CheckCircle2
                              size={16}
                              className="mt-0.5 shrink-0 text-[#37853F]"
                            />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </RevealOnScroll>
                </div>
              </Container>
            </section>
          );
        })}
      </div>

      <CtaSection />
    </>
  );
}
