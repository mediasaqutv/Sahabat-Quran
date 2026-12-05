import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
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
  fetchYouTubeMetaClient,
  getYouTubeWatchUrl,
} from '@/data/galleryData';
import { useSiteContent } from '@/context/ContentContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import {
  handleImageErrorWithDriveFallback,
  normalizeImageUrl,
} from '@/utils/imageUrl';
import pavilionBg from '@/assets/images/pavilion-bg.jpg';

const PHOTO_SORT_OPTIONS = [
  { value: 'newest', label: 'Terbaru (Default)' },
  { value: 'oldest', label: 'Terlama' },
  { value: 'title-asc', label: 'Judul A – Z' },
  { value: 'title-desc', label: 'Judul Z – A' },
  { value: 'category-asc', label: 'Kategori A – Z' },
];

const VIDEO_SORT_OPTIONS = [
  { value: 'newest', label: 'Terbaru (Default)' },
  { value: 'oldest', label: 'Terlama' },
  { value: 'title-asc', label: 'Judul A – Z' },
  { value: 'title-desc', label: 'Judul Z – A' },
  { value: 'duration-desc', label: 'Durasi Terpanjang' },
  { value: 'duration-asc', label: 'Durasi Terpendek' },
];

function parseDurationToSeconds(durationText = '') {
  const parts = String(durationText || '')
    .trim()
    .split(':')
    .map((n) => Number.parseInt(n, 10));
  if (!parts.length || parts.some((n) => Number.isNaN(n))) return 0;
  return parts.reduce((acc, part) => acc * 60 + part, 0);
}

export default function GalleryPage() {
  useDocumentTitle('Gallery');
  const { content } = useSiteContent();
  const gallery = content.gallery;
  const photos = gallery.photos || [];
  const videos = gallery.videos || [];
  const categories = gallery.categories || ['Semua'];

  const [activeCategory, setActiveCategory] = useState('Semua');
  const [photoSort, setPhotoSort] = useState('newest');
  const [photoSearch, setPhotoSearch] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const [activeVideoCategory, setActiveVideoCategory] = useState('Semua');
  const [videoSort, setVideoSort] = useState('newest');
  const [autoVideoMeta, setAutoVideoMeta] = useState({});

  const catScrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const youtubeChannelUrl =
    content.contact.info.socials?.find((item) => item.name === 'YouTube')
      ?.href || 'https://youtube.com';

  // Update tombol panah kiri/kanan pada navbar kategori foto
  const updateCatScrollState = () => {
    const el = catScrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateCatScrollState();
    const el = catScrollRef.current;
    if (!el) return undefined;
    el.addEventListener('scroll', updateCatScrollState, { passive: true });
    window.addEventListener('resize', updateCatScrollState);
    return () => {
      el.removeEventListener('scroll', updateCatScrollState);
      window.removeEventListener('resize', updateCatScrollState);
    };
  }, [categories.length]);

  const scrollCategoriesBy = (delta) => {
    catScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  // Ambil judul & durasi asli otomatis dari link YouTube untuk semua kartu yang memiliki URL YouTube
  useEffect(() => {
    let cancelled = false;

    async function loadVideoMeta() {
      const entries = await Promise.all(
        videos.map(async (video) => {
          const id = extractYouTubeId(video.youtubeUrl);
          if (!id) return null;
          const meta = await fetchYouTubeMetaClient(video.youtubeUrl);
          return meta ? [id, meta] : null;
        })
      );

      if (cancelled) return;
      const next = {};
      entries.forEach((entry) => {
        if (entry) next[entry[0]] = entry[1];
      });
      if (Object.keys(next).length > 0) {
        setAutoVideoMeta((prev) => ({ ...prev, ...next }));
      }
    }

    loadVideoMeta();
    return () => {
      cancelled = true;
    };
  }, [videos]);

  // Hitung jumlah foto per kategori untuk badge di navbar sortir
  const photoCountByCategory = useMemo(() => {
    const counts = { Semua: photos.length };
    photos.forEach((item) => {
      if (item.category) {
        counts[item.category] = (counts[item.category] || 0) + 1;
      }
    });
    return counts;
  }, [photos]);

  // Filter & sortir foto
  const filteredItems = useMemo(() => {
    const q = photoSearch.trim().toLowerCase();
    const list = photos.filter((item) => {
      const matchCat =
        activeCategory === 'Semua' || item.category === activeCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        String(item.title || '').toLowerCase().includes(q) ||
        String(item.description || '').toLowerCase().includes(q) ||
        String(item.category || '').toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (photoSort === 'oldest') {
      sorted.reverse();
    } else if (photoSort === 'title-asc') {
      sorted.sort((a, b) =>
        String(a.title || '').localeCompare(String(b.title || ''), 'id')
      );
    } else if (photoSort === 'title-desc') {
      sorted.sort((a, b) =>
        String(b.title || '').localeCompare(String(a.title || ''), 'id')
      );
    } else if (photoSort === 'category-asc') {
      sorted.sort((a, b) => {
        const catCmp = String(a.category || '').localeCompare(
          String(b.category || ''),
          'id'
        );
        return catCmp !== 0
          ? catCmp
          : String(a.title || '').localeCompare(String(b.title || ''), 'id');
      });
    }
    return sorted;
  }, [photos, activeCategory, photoSearch, photoSort]);

  const hasActivePhotoFilter =
    activeCategory !== 'Semua' ||
    photoSort !== 'newest' ||
    photoSearch.trim() !== '';

  const resetPhotoFilters = () => {
    setActiveCategory('Semua');
    setPhotoSort('newest');
    setPhotoSearch('');
    setLightboxIndex(null);
  };

  // Kategori & sortir video YouTube
  const videoCategories = useMemo(() => {
    const set = new Set();
    videos.forEach((v) => {
      if (v.category) set.add(v.category);
    });
    return ['Semua', ...Array.from(set)];
  }, [videos]);

  const filteredVideos = useMemo(() => {
    const base =
      activeVideoCategory === 'Semua'
        ? videos
        : videos.filter((v) => v.category === activeVideoCategory);

    const enriched = base.map((video) => {
      const videoId = extractYouTubeId(video.youtubeUrl);
      const fetchedMeta = videoId ? autoVideoMeta[videoId] : null;
      return {
        video,
        videoId,
        displayTitle: fetchedMeta?.title || video.title,
        displayDuration: fetchedMeta?.duration || video.duration,
      };
    });

    const sorted = [...enriched];
    if (videoSort === 'oldest') {
      sorted.reverse();
    } else if (videoSort === 'title-asc') {
      sorted.sort((a, b) =>
        String(a.displayTitle || '').localeCompare(
          String(b.displayTitle || ''),
          'id'
        )
      );
    } else if (videoSort === 'title-desc') {
      sorted.sort((a, b) =>
        String(b.displayTitle || '').localeCompare(
          String(a.displayTitle || ''),
          'id'
        )
      );
    } else if (videoSort === 'duration-desc') {
      sorted.sort(
        (a, b) =>
          parseDurationToSeconds(b.displayDuration) -
          parseDurationToSeconds(a.displayDuration)
      );
    } else if (videoSort === 'duration-asc') {
      sorted.sort(
        (a, b) =>
          parseDurationToSeconds(a.displayDuration) -
          parseDurationToSeconds(b.displayDuration)
      );
    }
    return sorted;
  }, [videos, activeVideoCategory, videoSort, autoVideoMeta]);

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
        badge={gallery.header.badge}
        title={gallery.header.title}
        subtitle={gallery.header.subtitle}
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
          {/* Navbar Filter & Sortir Galeri Foto */}
          <nav
            aria-label="Filter dan sortir galeri foto"
            className="rounded-2xl border border-[#D5EBD7] bg-white/95 p-3 shadow-md shadow-[#37853F]/6 backdrop-blur-md sm:p-4"
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              {/* Baris Kategori Horizontal + Tombol Geser */}
              <div className="relative flex min-w-0 flex-1 items-center gap-1.5">
                {canScrollLeft && (
                  <button
                    type="button"
                    onClick={() => scrollCategoriesBy(-220)}
                    aria-label="Geser kategori ke kiri"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D5EBD7] bg-white text-[#37853F] shadow-xs transition-colors hover:border-[#4FC359] hover:bg-[#EEF8EF] cursor-pointer"
                  >
                    <ChevronLeft size={16} />
                  </button>
                )}

                <div
                  ref={catScrollRef}
                  className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto scroll-smooth py-0.5"
                >
                  {categories.map((category) => {
                    const isActive = activeCategory === category;
                    const count = photoCountByCategory[category] ?? 0;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => {
                          setActiveCategory(category);
                          setLightboxIndex(null);
                        }}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-all cursor-pointer sm:text-sm ${
                          isActive
                            ? 'bg-gradient-to-r from-[#37853F] to-[#4FC359] text-white shadow-md shadow-[#37853F]/20'
                            : 'border border-[#D5EBD7] bg-[#F7FBF7] text-slate-600 hover:border-[#4FC359] hover:text-[#37853F]'
                        }`}
                      >
                        <span>{category}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                            isActive
                              ? 'bg-white/25 text-white'
                              : 'bg-[#EEF8EF] text-[#37853F]'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {canScrollRight && (
                  <button
                    type="button"
                    onClick={() => scrollCategoriesBy(220)}
                    aria-label="Geser kategori ke kanan"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D5EBD7] bg-white text-[#37853F] shadow-xs transition-colors hover:border-[#4FC359] hover:bg-[#EEF8EF] cursor-pointer"
                  >
                    <ChevronRight size={16} />
                  </button>
                )}
              </div>

              {/* Divider vertikal di desktop */}
              <div className="hidden h-7 w-px shrink-0 bg-[#D5EBD7] lg:block" />

              {/* Kontrol Cari & Sortir */}
              <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                <div className="relative min-w-0 flex-1 sm:w-44 sm:flex-none">
                  <Search
                    size={14}
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={photoSearch}
                    onChange={(event) => {
                      setPhotoSearch(event.target.value);
                      setLightboxIndex(null);
                    }}
                    placeholder="Cari foto..."
                    aria-label="Cari foto galeri"
                    className="w-full rounded-full border border-[#D5EBD7] bg-[#F7FBF7] py-2 pr-7 pl-8 text-xs text-slate-700 placeholder:text-slate-400 transition-colors focus:border-[#37853F] focus:bg-white focus:outline-none"
                  />
                  {photoSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoSearch('');
                        setLightboxIndex(null);
                      }}
                      aria-label="Hapus pencarian"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <label className="relative inline-flex shrink-0 items-center">
                  <ArrowUpDown
                    size={14}
                    className="pointer-events-none absolute left-3 text-[#37853F]"
                  />
                  <select
                    value={photoSort}
                    onChange={(event) => {
                      setPhotoSort(event.target.value);
                      setLightboxIndex(null);
                    }}
                    aria-label="Urutkan foto"
                    className="appearance-none rounded-full border border-[#D5EBD7] bg-[#F7FBF7] py-2 pr-8 pl-8 text-xs font-semibold text-slate-700 transition-colors hover:border-[#4FC359] focus:border-[#37853F] focus:bg-white focus:outline-none cursor-pointer"
                  >
                    {PHOTO_SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <SlidersHorizontal
                    size={12}
                    className="pointer-events-none absolute right-3 text-slate-400"
                  />
                </label>
              </div>
            </div>

            {/* Info jumlah hasil & tombol reset */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF8EF] pt-2.5 text-[11px] text-slate-500">
              <span>
                Menampilkan{' '}
                <strong className="text-[#37853F]">{filteredItems.length}</strong>{' '}
                dari <strong>{photos.length}</strong> foto
                {activeCategory !== 'Semua' && (
                  <>
                    {' '}
                    di kategori{' '}
                    <strong className="text-slate-700">{activeCategory}</strong>
                  </>
                )}
              </span>

              {hasActivePhotoFilter && (
                <button
                  type="button"
                  onClick={resetPhotoFilters}
                  className="inline-flex items-center gap-1 rounded-full bg-[#EEF8EF] px-2.5 py-1 text-[11px] font-semibold text-[#37853F] transition-colors hover:bg-[#37853F] hover:text-white cursor-pointer"
                >
                  <RotateCcw size={11} />
                  Reset Filter
                </button>
              )}
            </div>
          </nav>

          {/* Photo Grid */}
          {filteredItems.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item, idx) => (
                <RevealOnScroll key={item.id || idx} delay={(idx % 3) * 80}>
                  <figure className="group relative overflow-hidden rounded-2xl border border-[#D5EBD7] bg-white shadow-md shadow-[#37853F]/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#4FC359] hover:shadow-xl hover:shadow-[#37853F]/12">
                    <button
                      type="button"
                      onClick={() => openLightbox(idx)}
                      className="block w-full text-left cursor-pointer focus:outline-none"
                      aria-label={`Perbesar foto ${item.title}`}
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#EEF8EF]">
                        <img
                          src={normalizeImageUrl(item.image)}
                          alt={item.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={(event) =>
                            handleImageErrorWithDriveFallback(event, item.image)
                          }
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
          ) : (
            <div className="mt-10 rounded-2xl border border-dashed border-[#D5EBD7] bg-[#F7FBF7] px-6 py-14 text-center">
              <p className="text-sm font-bold text-slate-800">
                Belum ada foto untuk filter yang dipilih
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Coba pilih kategori lain atau tampilkan semua dokumentasi foto.
              </p>
              <button
                type="button"
                onClick={resetPhotoFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#37853F] to-[#4FC359] px-5 py-2 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-[1.02] cursor-pointer"
              >
                <RotateCcw size={13} />
                Tampilkan Semua Foto
              </button>
            </div>
          )}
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
                  {gallery.youtubeSection.eyebrow}
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  {gallery.youtubeSection.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {gallery.youtubeSection.description}
                </p>
              </div>

              <a
                href={youtubeChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#D5EBD7] bg-white px-5 py-2.5 text-xs font-semibold text-[#37853F] shadow-xs transition-all hover:border-[#37853F] hover:bg-[#EEF8EF] md:self-auto"
              >
                <Youtube size={16} className="text-[#37853F]" />
                {gallery.youtubeSection.buttonText}
                <ArrowUpRight size={14} />
              </a>
            </div>
          </RevealOnScroll>

          {/* Navbar Filter & Sortir Video YouTube */}
          {videos.length > 0 && (
            <nav
              aria-label="Filter dan sortir video YouTube"
              className="mt-8 flex flex-col gap-3 rounded-2xl border border-[#D5EBD7] bg-white/95 p-3 shadow-sm shadow-[#37853F]/5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5">
                {videoCategories.map((category) => {
                  const isActive = activeVideoCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setActiveVideoCategory(category)}
                      className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-r from-[#37853F] to-[#4FC359] text-white shadow-sm'
                          : 'border border-[#D5EBD7] bg-[#F7FBF7] text-slate-600 hover:border-[#4FC359] hover:text-[#37853F]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <label className="relative inline-flex shrink-0 items-center self-start sm:self-auto">
                <ArrowUpDown
                  size={14}
                  className="pointer-events-none absolute left-3 text-[#37853F]"
                />
                <select
                  value={videoSort}
                  onChange={(event) => setVideoSort(event.target.value)}
                  aria-label="Urutkan video YouTube"
                  className="appearance-none rounded-full border border-[#D5EBD7] bg-[#F7FBF7] py-1.5 pr-8 pl-8 text-xs font-semibold text-slate-700 transition-colors hover:border-[#4FC359] focus:border-[#37853F] focus:bg-white focus:outline-none cursor-pointer"
                >
                  {VIDEO_SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <SlidersHorizontal
                  size={12}
                  className="pointer-events-none absolute right-3 text-slate-400"
                />
              </label>
            </nav>
          )}

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {filteredVideos.map(
              ({ video, videoId, displayTitle, displayDuration }, idx) => {
                const watchUrl = getYouTubeWatchUrl(
                  video.youtubeUrl,
                  youtubeChannelUrl
                );
                const previewThumb = videoId
                  ? `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`
                  : video.thumbnail;

                return (
                  <RevealOnScroll
                    key={video.id || idx}
                    delay={idx * 90}
                    className="h-full"
                  >
                    <a
                      href={watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Tonton ${displayTitle} di YouTube`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#D5EBD7] bg-white shadow-md shadow-[#37853F]/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#4FC359] hover:shadow-xl hover:shadow-[#37853F]/10"
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-[#153919]">
                        <img
                          src={previewThumb}
                          alt={displayTitle}
                          loading="lazy"
                          onError={(event) => {
                            const img = event.currentTarget;
                            if (videoId && img.src.includes('maxresdefault.jpg')) {
                              img.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
                            } else if (
                              video.thumbnail &&
                              img.src !== video.thumbnail
                            ) {
                              img.src = video.thumbnail;
                            }
                          }}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#163D1B]/80 via-black/15 to-transparent" />
                        <span className="absolute top-3 left-3 rounded-full border border-[#D0B566]/65 bg-[#25612B]/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                          {video.category}
                        </span>
                        {displayDuration && (
                          <span className="absolute right-3 bottom-3 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-semibold text-white">
                            {displayDuration}
                          </span>
                        )}
                        <span className="absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#D0B566] bg-gradient-to-br from-[#37853F] to-[#4FC359] text-white shadow-xl transition-transform duration-300 group-hover:scale-110">
                          <Play size={22} className="ml-0.5 fill-white" />
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-base font-bold text-slate-900 transition-colors group-hover:text-[#37853F]">
                          {displayTitle}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {video.description}
                        </p>
                        <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-[#37853F]">
                          Tonton di YouTube
                          <ArrowUpRight size={13} />
                        </span>
                      </div>
                    </a>
                  </RevealOnScroll>
                );
              }
            )}
          </div>
        </Container>
      </section>

      <CtaSection />

      {/* Lightbox Modal */}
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
                  src={normalizeImageUrl(currentItem.image)}
                  alt={currentItem.title}
                  referrerPolicy="no-referrer"
                  onError={(event) =>
                    handleImageErrorWithDriveFallback(event, currentItem.image)
                  }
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
