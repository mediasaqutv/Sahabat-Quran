import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Play,
  X,
  Youtube,
} from 'lucide-react';
import Container from '@/components/common/Container';
import ParallaxHeader from '@/components/parallax/ParallaxHeader';
import ParallaxLayer from '@/components/parallax/ParallaxLayer';
import RevealOnScroll from '@/components/parallax/RevealOnScroll';
import CtaSection from '@/components/sections/CtaSection';
import {
  extractYouTubeId,
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  GALLERY_VIDEOS,
} from '@/data/galleryData';
import { CONTACT_INFO } from '@/data/contact';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import pavilionBg from '@/assets/images/pavilion-bg.jpg';

export default function GalleryPage() {
  useDocumentTitle('Gallery');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [playingVideoId, setPlayingVideoId] = useState(null);

  const youtubeChannelUrl =
    CONTACT_INFO.socials.find((item) => item.name === 'YouTube')?.href ||
    'https://youtube.com';

  const filteredItems =
    activeCategory === 'Semua'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const isLightboxOpen =
    lightboxIndex !== null && filteredItems[lightboxIndex] !== undefined;

  const openLightbox = (index) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  const showPrev = () => {
    setLightboxIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + filteredItems.length) % filteredItems.length
    );
  };

  const showNext = () => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredItems.length
    );
  };

  useEffect(() => {
    if (!isLightboxOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') showPrev();
      if (event.key === 'ArrowRight') showNext();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLightboxOpen, filteredItems.length]);

  const currentItem = isLightboxOpen ? filteredItems[lightboxIndex] : null;

  return (
    <>
      <ParallaxHeader
        image={pavilionBg}
        badge="Gallery Sahabat Qur'an"
        title="Gallery Kegiatan & Lingkungan Belajar"
        subtitle="Dokumentasi suasana pembelajaran Tahsin Anak-Anak & Dewasa, Pesantren Tahfizh, PKBM Paket A, B, dan C, serta lingkungan belajar yang asri dan menenangkan."
      />

      <section className="relative overflow-hidden bg-white py-20 sm:py-24">
        <ParallaxLayer
          speed={-0.12}
          maxOffset={60}
          className="pointer-events-none absolute top-10 -left-24 h-72 w-72 rounded-full bg-[#4FC359]/12 blur-3xl"
        />
        <ParallaxLayer
          speed={0.1}
          maxOffset={60}
          className="pointer-events-none absolute right-0 bottom-16 h-80 w-80 rounded-full bg-[#D0B566]/18 blur-3xl"
        />

        <Container className="relative z-10">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2.5">
            {GALLERY_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setActiveCategory(category);
                    setLightboxIndex(null);
                  }}
                  className={`rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all cursor-pointer sm:text-sm ${
                    isActive
                      ? 'bg-gradient-to-r from-[#37853F] to-[#4FC359] text-white shadow-md shadow-[#37853F]/20'
                      : 'border border-[#D5EBD7] bg-[#F7FBF7] text-slate-600 hover:border-[#4FC359] hover:text-[#37853F]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Photo Grid */}
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item, idx) => (
              <RevealOnScroll key={item.id} delay={(idx % 3) * 80}>
                <figure className="group relative overflow-hidden rounded-2xl border border-[#D5EBD7] bg-white shadow-md shadow-[#37853F]/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#4FC359] hover:shadow-xl hover:shadow-[#37853F]/12">
                  <button
                    type="button"
                    onClick={() => openLightbox(idx)}
                    className="block w-full text-left cursor-pointer focus:outline-none"
                    aria-label={`Perbesar foto ${item.title}`}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#EEF8EF]">
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1D4B22]/75 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-85" />

                      <span className="absolute top-3.5 left-3.5 rounded-full border border-[#D0B566]/65 bg-[#25612B]/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                        {item.category}
                      </span>

                      <span className="absolute right-3.5 bottom-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100">
                        <Expand size={15} />
                      </span>
                    </div>

                    <figcaption className="p-5">
                      <h2 className="text-base font-bold text-slate-900 transition-colors group-hover:text-[#37853F]">
                        {item.title}
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {item.description}
                      </p>
                    </figcaption>
                  </button>
                </figure>
              </RevealOnScroll>
            ))}
          </div>
        </Container>
      </section>

      {/* Section Video YouTube */}
      <section className="relative border-t border-[#D5EBD7] bg-gradient-to-b from-[#F7FBF7] via-white to-[#F7FBF7] py-20 sm:py-28">
        <Container>
          <RevealOnScroll>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#37853F] uppercase">
                  <Youtube size={16} className="text-[#D0B566]" />
                  Channel YouTube
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Galeri Video &amp; Dokumentasi YouTube
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Saksikan video kegiatan belajar Tahsin, halaqah Pesantren
                  Tahfizh, serta informasi program PKBM Paket A, B, dan C
                  Sahabat Qur&apos;an.
                </p>
              </div>

              <a
                href={youtubeChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#D5EBD7] bg-white px-5 py-2.5 text-xs font-semibold text-[#37853F] shadow-xs transition-all hover:border-[#37853F] hover:bg-[#EEF8EF] md:self-auto"
              >
                <Youtube size={16} className="text-[#37853F]" />
                Kunjungi YouTube Kami
                <ArrowUpRight size={14} />
              </a>
            </div>
          </RevealOnScroll>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {GALLERY_VIDEOS.map((video, idx) => {
              const videoId = extractYouTubeId(video.youtubeUrl);
              const isPlaying = Boolean(videoId) && playingVideoId === video.id;
              const previewThumb = videoId
                ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
                : video.thumbnail;

              return (
                <RevealOnScroll key={video.id} delay={idx * 90} className="h-full">
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#D5EBD7] bg-white shadow-md shadow-[#37853F]/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#4FC359] hover:shadow-xl hover:shadow-[#37853F]/10">
                    <div className="relative aspect-video w-full overflow-hidden bg-[#153919]">
                      {isPlaying ? (
                        <iframe
                          title={video.title}
                          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
                          className="h-full w-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : videoId ? (
                        <button
                          type="button"
                          onClick={() => setPlayingVideoId(video.id)}
                          aria-label={`Putar video ${video.title}`}
                          className="relative block h-full w-full cursor-pointer focus:outline-none"
                        >
                          <img
                            src={previewThumb}
                            alt={video.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#163D1B]/80 via-black/20 to-transparent" />
                          <span className="absolute top-3 left-3 rounded-full border border-[#D0B566]/65 bg-[#25612B]/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                            {video.category}
                          </span>
                          <span className="absolute right-3 bottom-3 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-white">
                            {video.duration}
                          </span>
                          <span className="absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#D0B566] bg-gradient-to-br from-[#37853F] to-[#4FC359] text-white shadow-xl transition-transform duration-300 group-hover:scale-110">
                            <Play size={22} className="ml-0.5 fill-white" />
                          </span>
                        </button>
                      ) : (
                        <a
                          href={youtubeChannelUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Buka video ${video.title} di YouTube`}
                          className="relative block h-full w-full"
                        >
                          <img
                            src={previewThumb}
                            alt={video.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#163D1B]/85 via-black/25 to-transparent" />
                          <span className="absolute top-3 left-3 rounded-full border border-[#D0B566]/65 bg-[#25612B]/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                            {video.category}
                          </span>
                          <span className="absolute right-3 bottom-3 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-white">
                            {video.duration}
                          </span>
                          <span className="absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#D0B566] bg-gradient-to-br from-[#37853F] to-[#4FC359] text-white shadow-xl transition-transform duration-300 group-hover:scale-110">
                            <Play size={22} className="ml-0.5 fill-white" />
                          </span>
                        </a>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-base font-bold text-slate-900 transition-colors group-hover:text-[#37853F]">
                        {video.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {video.description}
                      </p>
                    </div>
                  </article>
                </RevealOnScroll>
              );
            })}
          </div>
        </Container>
      </section>

      <CtaSection />

      {/* Lightbox Modal (di-render langsung ke document.body agar selalu center di viewport) */}
      {isLightboxOpen &&
        currentItem &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={currentItem.title}
            onClick={closeLightbox}
            className="fixed inset-0 z-[120] flex h-dvh w-screen items-center justify-center bg-[#102913]/92 p-4 backdrop-blur-md sm:p-6 md:p-10"
          >
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Tutup tampilan foto"
              className="fixed top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#102913]/75 text-white backdrop-blur-md transition-colors hover:border-[#D0B566] hover:bg-[#D0B566] hover:text-[#1D3B1F] cursor-pointer sm:top-6 sm:right-6 sm:h-11 sm:w-11"
            >
              <X size={20} />
            </button>

            {filteredItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    showPrev();
                  }}
                  aria-label="Foto sebelumnya"
                  className="fixed top-1/2 left-3 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#102913]/70 text-white backdrop-blur-md transition-colors hover:border-[#D0B566] hover:bg-[#D0B566] hover:text-[#1D3B1F] cursor-pointer md:left-6 md:flex"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    showNext();
                  }}
                  aria-label="Foto berikutnya"
                  className="fixed top-1/2 right-3 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#102913]/70 text-white backdrop-blur-md transition-colors hover:border-[#D0B566] hover:bg-[#D0B566] hover:text-[#1D3B1F] cursor-pointer md:right-6 md:flex"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}

            <div
              onClick={(event) => event.stopPropagation()}
              className="flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#D0B566]/45 bg-white shadow-2xl sm:rounded-3xl"
            >
              <div className="relative flex min-h-0 flex-1 items-center justify-center bg-[#0D2110]">
                <img
                  src={currentItem.image}
                  alt={currentItem.title}
                  className="max-h-[62dvh] w-full object-contain sm:max-h-[68dvh]"
                />
              </div>

              <div className="flex flex-col justify-between gap-3 border-t border-[#EEF8EF] bg-white p-4 sm:flex-row sm:items-center sm:p-6">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold tracking-[0.18em] text-[#B39644] uppercase">
                    {currentItem.category}
                  </span>
                  <h3 className="mt-0.5 text-base font-bold text-slate-900 sm:text-lg">
                    {currentItem.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {currentItem.description}
                  </p>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                  {filteredItems.length > 1 && (
                    <div className="flex items-center gap-1.5 md:hidden">
                      <button
                        type="button"
                        onClick={showPrev}
                        aria-label="Foto sebelumnya"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D5EBD7] bg-[#F7FBF7] text-[#37853F] cursor-pointer"
                      >
                        <ChevronLeft size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={showNext}
                        aria-label="Foto berikutnya"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D5EBD7] bg-[#F7FBF7] text-[#37853F] cursor-pointer"
                      >
                        <ChevronRight size={17} />
                      </button>
                    </div>
                  )}
                  <span className="rounded-full bg-[#EEF8EF] px-3.5 py-1 text-xs font-bold text-[#37853F]">
                    {lightboxIndex + 1} / {filteredItems.length}
                  </span>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
