import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TransitionLink as Link } from '@/components/common/TransitionLink';
import galleryTahsin from '@/assets/images/gallery-tahsin.jpg';
import galleryTahfizh from '@/assets/images/gallery-tahfizh.jpg';
import galleryPkbm from '@/assets/images/gallery-pkbm.jpg';
import galleryGarden from '@/assets/images/gallery-garden.jpg';

const HERO_SLIDES = [
  {
    id: 'tahsin',
    tag: 'Tahsin Anak & Dewasa',
    title: 'Ruang Talaqqi & Perbaikan Bacaan Al-Qur’an',
    image: galleryTahsin,
  },
  {
    id: 'tahfizh',
    tag: 'Pesantren Tahfizh',
    title: 'Aula Halaqah Ziyadah & Muraja’ah Santri',
    image: galleryTahfizh,
  },
  {
    id: 'pkbm',
    tag: 'PKBM Paket A, B & C',
    title: 'Ruang Belajar Pendidikan Kesetaraan',
    image: galleryPkbm,
  },
  {
    id: 'lingkungan',
    tag: 'Lingkungan Asri',
    title: 'Suasana Kampus Hijau & Menenangkan',
    image: galleryGarden,
  },
];

const SLIDE_INTERVAL_MS = 4200;

export default function HeroPhotoSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = HERO_SLIDES.length;

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, total]);

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const nextPreviewIndex = (activeIndex + 1) % total;

  return (
    <div
      className="relative mx-auto w-full max-w-md lg:ml-auto lg:max-w-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Decorative layered card peeking behind for depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-3 -right-3 -bottom-3 left-4 rotate-2 overflow-hidden rounded-3xl border border-[#D0B566]/35 bg-white/10 shadow-xl backdrop-blur-sm transition-all duration-700"
      >
        <img
          src={HERO_SLIDES[nextPreviewIndex].image}
          alt=""
          className="h-full w-full object-cover opacity-35 blur-[1px]"
        />
      </div>

      {/* Main Sliding Frame */}
      <div className="relative overflow-hidden rounded-3xl border border-[#D0B566]/60 bg-[#1F5324] shadow-2xl shadow-black/35">
        <div className="relative aspect-[4/4.4] w-full overflow-hidden sm:aspect-[4/3.6] lg:aspect-[4/4.3]">
          <div
            className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
          >
            {HERO_SLIDES.map((slide, idx) => (
              <div
                key={slide.id}
                className="relative h-full w-full shrink-0 overflow-hidden"
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  className={`h-full w-full object-cover transition-transform duration-[4200ms] ease-linear ${
                    idx === activeIndex ? 'scale-108' : 'scale-100'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#163D1B]/90 via-[#1E4F23]/20 to-transparent" />
              </div>
            ))}
          </div>

          {/* Top Bar: Counter + Gallery Shortcut */}
          <div className="absolute top-4 right-4 left-4 z-10 flex items-center justify-between">
            <span className="rounded-full border border-[#D0B566]/65 bg-[#1B4920]/70 px-3 py-1 text-[11px] font-semibold tracking-wider text-white backdrop-blur-md">
              {HERO_SLIDES[activeIndex].tag}
            </span>
            <Link
              to="/gallery"
              className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md transition-colors hover:border-[#D0B566] hover:bg-[#D0B566] hover:text-[#1D3B1F]"
            >
              Gallery
            </Link>
          </div>

          {/* Bottom Caption + Arrow Controls */}
          <div className="absolute right-0 bottom-0 left-0 z-10 p-5 sm:p-6">
            <div className="flex items-end justify-between gap-4">
              <div key={HERO_SLIDES[activeIndex].id} className="min-w-0">
                <p className="text-[11px] font-bold tracking-[0.2em] text-[#D0B566] uppercase">
                  0{activeIndex + 1} / 0{total}
                </p>
                <p className="mt-1 text-base font-bold leading-snug text-white sm:text-lg">
                  {HERO_SLIDES[activeIndex].title}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Foto sebelumnya"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md transition-all hover:border-[#D0B566] hover:bg-[#D0B566] hover:text-[#1D3B1F] cursor-pointer"
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Foto berikutnya"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md transition-all hover:border-[#D0B566] hover:bg-[#D0B566] hover:text-[#1D3B1F] cursor-pointer"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>

            {/* Slide Indicator Dots */}
            <div className="mt-4 flex items-center gap-2">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Tampilkan foto ${slide.tag}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeIndex
                      ? 'w-9 bg-[#D0B566]'
                      : 'w-2.5 bg-white/40 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Animated auto-slide progress bar */}
          {!isPaused && (
            <div
              key={activeIndex}
              aria-hidden="true"
              className="animate-hero-slide-progress absolute right-0 bottom-0 left-0 z-20 h-[3px] origin-left bg-gradient-to-r from-[#4FC359] to-[#D0B566]"
            />
          )}
        </div>
      </div>
    </div>
  );
}
