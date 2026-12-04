import { TransitionLink as Link } from '@/components/common/TransitionLink';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import Container from '@/components/common/Container';
import ParallaxLayer from '@/components/parallax/ParallaxLayer';
import RevealOnScroll from '@/components/parallax/RevealOnScroll';
import { FEATURE_ITEMS } from '@/data/homeContent';

const ICONS = {
  tahsin: BookOpen,
  tahfizh: BookMarked,
  pkbm: GraduationCap,
};

export default function FeaturesSection() {
  return (
    <section
      id="program"
      className="relative scroll-mt-16 overflow-hidden bg-white py-24 sm:py-32"
    >
      {/* Decorative parallax light accents */}
      <ParallaxLayer
        speed={-0.14}
        maxOffset={80}
        className="pointer-events-none absolute top-14 -left-24 h-72 w-72 rounded-full bg-[#4FC359]/15 blur-3xl"
      />
      <ParallaxLayer
        speed={0.12}
        maxOffset={80}
        className="pointer-events-none absolute right-0 bottom-10 h-80 w-80 rounded-full bg-[#D0B566]/20 blur-3xl"
      />

      <Container className="relative z-10">
        <RevealOnScroll>
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#37853F] uppercase">
              <span className="h-2 w-2 rounded-full bg-[#D0B566]" />
              Program Pendidikan Sahabat Qur&apos;an
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Tiga Pilar Pendidikan Terpadu untuk Semua Usia
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Dirancang untuk menemani perjalanan belajar Al-Qur’an sekaligus
              memenuhi kebutuhan pendidikan kesetaraan resmi secara selaras.
            </p>
          </div>
        </RevealOnScroll>

        <div className="mt-14 grid gap-6 md:grid-cols-3 md:gap-8">
          {FEATURE_ITEMS.map((item, idx) => {
            const Icon = ICONS[item.id] || BookOpen;

            return (
              <ParallaxLayer
                key={item.id}
                speed={item.parallaxSpeed}
                maxOffset={36}
                className="h-full"
              >
                <RevealOnScroll delay={idx * 100} className="h-full">
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#D5EBD7] bg-white p-7 shadow-lg shadow-[#37853F]/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#4FC359] hover:shadow-xl hover:shadow-[#37853F]/10">
                    <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#37853F] via-[#4FC359] to-[#D0B566] opacity-85 transition-opacity group-hover:opacity-100" />

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold tracking-wider text-[#B39644]">
                        {item.tag}
                      </span>
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#37853F] to-[#4FC359] text-white shadow-md shadow-[#37853F]/20 transition-transform duration-300 group-hover:scale-105">
                        <Icon size={18} />
                      </span>
                    </div>

                    <h3 className="mt-6 text-xl font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-[#EEF8EF] pt-5">
                      {item.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600"
                        >
                          <CheckCircle2
                            size={15}
                            className="mt-0.5 shrink-0 text-[#4FC359]"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-6">
                      <Link
                        to={item.href}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#37853F] transition-colors hover:text-[#4FC359]"
                      >
                        Detail Program
                        <ArrowRight
                          size={15}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </Link>
                    </div>
                  </article>
                </RevealOnScroll>
              </ParallaxLayer>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
