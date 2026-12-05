import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
} from 'lucide-react';
import Container from '@/components/common/Container';
import Button from '@/components/common/Button';
import ParallaxLayer from '@/components/parallax/ParallaxLayer';
import JournalSlideDeck from '@/components/sections/JournalSlideDeck';
import { useSectionParallax } from '@/hooks/useParallax';
import { getWhatsAppUrl } from '@/data/contact';
import slide1 from '@/assets/images/hero/slide-1.jpg';
import slide2 from '@/assets/images/hero/slide-2.jpg';
import slide3 from '@/assets/images/hero/slide-3.jpg';
import slide4 from '@/assets/images/hero/slide-4.jpg';

const HERO_BG_SLIDES = [
  {
    id: 'slide-1',
    label: "Santri Sahabat Qur'an",
    image: slide1,
  },
  {
    id: 'slide-2',
    label: 'Tahsin Anak & Dewasa',
    image: slide2,
  },
  {
    id: 'slide-3',
    label: 'Pesantren Tahfizh',
    image: slide3,
  },
  {
    id: 'slide-4',
    label: 'PKBM Paket A, B & C',
    image: slide4,
  },
];

const SLIDE_INTERVAL_MS = 5000;

export default function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const { containerRef, targetRef } = useSectionParallax({
    speed: 0.35,
    scale: 1.16,
    maxOffset: 110,
  });

  const total = HERO_BG_SLIDES.length;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [total]);

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative flex min-h-screen items-center overflow-hidden bg-gradient-to-br from-[#235B29] via-[#37853F] to-[#4FC359] pt-28 pb-16 lg:bg-none lg:pt-24"
    >
      {/* Desktop/Landscape Only: Parallax Full-Bleed Background Slideshow */}
      <div
        ref={targetRef}
        aria-hidden="true"
        className="parallax-gpu pointer-events-none absolute -inset-y-36 inset-x-0 z-0 hidden lg:block"
      >
        <div
          className="flex h-full w-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
        >
          {HERO_BG_SLIDES.map((slide, idx) => (
            <div
              key={slide.id}
              className="relative h-full w-full shrink-0 overflow-hidden"
            >
              <img
                src={slide.image}
                alt={slide.label}
                className={`h-full w-full object-cover object-center transition-transform duration-[5000ms] ease-linear ${
                  idx === activeIndex ? 'scale-106' : 'scale-100'
                }`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Desktop/Landscape Only: Brand Green Gradient Overlay (pekat di kiri, transparan di kanan) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 hidden lg:block"
        style={{
          background:
            'linear-gradient(90deg, rgba(30, 83, 36, 0.94) 0%, rgba(55, 133, 63, 0.76) 38%, rgba(79, 195, 89, 0.22) 64%, rgba(79, 195, 89, 0) 86%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-28 bg-gradient-to-b from-[#1A471F]/50 to-transparent lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden h-28 bg-gradient-to-t from-[#1A471F]/55 to-transparent lg:block"
      />

      {/* Ambient floating glow layer */}
      <ParallaxLayer
        speed={-0.16}
        maxOffset={90}
        className="pointer-events-none absolute -top-10 left-1/4 z-10 h-72 w-72 rounded-full bg-[#D0B566]/20 blur-3xl sm:h-96 sm:w-96"
      />

      {/* Foreground Content */}
      <div className="relative z-20 w-full">
        <Container className="text-left">
          <ParallaxLayer speed={-0.07} maxOffset={50} className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D0B566]/65 bg-white/12 px-4 py-1.5 text-xs font-semibold tracking-wider text-white uppercase backdrop-blur-md">
              <BookOpen size={14} className="text-[#D0B566]" />
              Lembaga Pendidikan Al-Qur’an &amp; Kesetaraan
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
              Membentuk Generasi Qur’ani Bersama{' '}
              <span className="font-serif font-normal italic text-[#D0B566]">
                Sahabat Qur&apos;an
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
              Menghadirkan pendidikan terpadu mulai dari Tahsin Anak-Anak &amp;
              Dewasa, Pesantren Tahfizh, hingga PKBM Paket A, B, dan C dalam
              lingkungan yang hangat, terarah, dan beradab.
            </p>

            {/* Mobile / Portrait Only: 3D Journal Flip Slide Card sebelum tombol CTA */}
            <div className="mt-6 lg:hidden">
              <JournalSlideDeck
                slides={HERO_BG_SLIDES}
                activeIndex={activeIndex}
                onSelect={setActiveIndex}
                onPrev={goPrev}
                onNext={goNext}
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-start gap-4 lg:mt-10">
              <a href="#program">
                <Button variant="gold">
                  Lihat Program Unggulan
                  <ArrowRight size={16} />
                </Button>
              </a>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="glass">
                  <MessageCircle size={16} />
                  Chat Admin
                </Button>
              </a>
            </div>
          </ParallaxLayer>

          {/* Desktop/Landscape Only: Subtle Background Slide Controls */}
          <div className="mt-16 hidden items-center justify-between gap-4 border-t border-white/15 pt-6 lg:flex">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold tracking-[0.2em] text-[#D0B566]">
                0{activeIndex + 1} / 0{total}
              </span>
              <span className="h-3 w-px bg-white/25" />
              <span className="text-xs font-medium text-white/85">
                {HERO_BG_SLIDES[activeIndex].label}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {HERO_BG_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Tampilkan latar ${slide.label}`}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activeIndex
                        ? 'w-9 bg-[#D0B566]'
                        : 'w-2.5 bg-white/40 hover:bg-white/75'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Latar sebelumnya"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-all hover:border-[#D0B566] hover:bg-[#D0B566] hover:text-[#1D3B1F] cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Latar berikutnya"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-all hover:border-[#D0B566] hover:bg-[#D0B566] hover:text-[#1D3B1F] cursor-pointer"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
