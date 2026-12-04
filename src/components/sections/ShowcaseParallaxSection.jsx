import { TransitionLink as Link } from '@/components/common/TransitionLink';
import { ArrowUpRight } from 'lucide-react';
import Container from '@/components/common/Container';
import Button from '@/components/common/Button';
import ParallaxSection from '@/components/parallax/ParallaxSection';
import ParallaxLayer from '@/components/parallax/ParallaxLayer';
import RevealOnScroll from '@/components/parallax/RevealOnScroll';
import { SHOWCASE_STATS } from '@/data/homeContent';
import showcaseBg from '@/assets/images/showcase-bg.jpg';

export default function ShowcaseParallaxSection() {
  return (
    <ParallaxSection
      id="terpadu"
      image={showcaseBg}
      alt="Suasana arsitektur tenang yang mencerminkan lingkungan belajar Sahabat Qur'an"
      speed={0.32}
      scale={1.2}
      className="scroll-mt-16 py-28 sm:py-36"
      overlayClassName="bg-gradient-to-r from-[#25612B]/92 via-[#37853F]/84 to-[#4FC359]/72"
    >
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <RevealOnScroll>
              <span className="inline-block rounded-full border border-[#D0B566]/70 bg-[#D0B566]/20 px-4 py-1 text-xs font-semibold tracking-wider text-white uppercase backdrop-blur-md">
                Pendidikan Terpadu
              </span>
              <h2 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl">
                Menyatukan Al-Qur’an,{' '}
                <span className="font-serif font-normal italic text-[#D0B566]">
                  adab mulia,
                </span>{' '}
                dan kesetaraan resmi
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90">
                Di Sahabat Qur&apos;an, santri maupun peserta didik tidak perlu memilih antara
                mendalami bacaan dan hafalan Al-Qur’an atau menuntaskan jenjang
                pendidikan formal. Program Tahsin, Pesantren Tahfizh, dan PKBM
                Paket A, B, serta C kami rancang agar berjalan beriringan.
              </p>

              <div className="mt-8">
                <Link to="/program">
                  <Button variant="white">
                    Eksplorasi Semua Program
                    <ArrowUpRight size={16} />
                  </Button>
                </Link>
              </div>
            </RevealOnScroll>
          </div>

          <div className="lg:col-span-5">
            <ParallaxLayer speed={-0.08} maxOffset={48}>
              <RevealOnScroll direction="left" delay={120}>
                <div className="rounded-3xl border border-[#D0B566]/45 bg-white/95 p-7 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8">
                  <p className="text-xs font-bold tracking-[0.2em] text-[#B39644] uppercase">
                    Ringkasan Program Sahabat Qur&apos;an
                  </p>
                  <div className="mt-6 divide-y divide-[#D5EBD7]">
                    {SHOWCASE_STATS.map((stat) => (
                      <div
                        key={stat.label}
                        className="flex items-baseline justify-between gap-4 py-4 first:pt-0 last:pb-0"
                      >
                        <span className="text-sm font-medium text-slate-600">
                          {stat.label}
                        </span>
                        <span className="text-brand-gradient shrink-0 text-2xl font-extrabold">
                          {stat.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </RevealOnScroll>
            </ParallaxLayer>
          </div>
        </div>
      </Container>
    </ParallaxSection>
  );
}
