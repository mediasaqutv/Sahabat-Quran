import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpDown,
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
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
  getAlbumImages,
  handleImageErrorWithDriveFallback,
  normalizeImageUrl,
} from '@/utils/imageUrl';
import { formatGalleryDateId, sortGalleryPhotos } from '@/utils/galleryDate';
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

const DESKTOP_PHOTOS_PER_SLIDE = 6; // 3 kolom x 2 baris di desktop (lg+)
const MOBILE_PHOTOS_PER_SLIDE = 2; // 2 kolom x 1 baris di mobile/tablet (< lg)
const GALLERY_AUTO_SLIDE_MS = 5000;

export default function GalleryPage() {
  useDocumentTitle('Gallery');
  const { content } = useSiteContent();
  const gallery = content.gallery;
  const photos = gallery.photos || [];
  const videos = gallery.videos || [];
  const categories = gallery.categories || ['Semua'];

  const [isDesktopGrid, setIsDesktopGrid] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  );
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [photoSort, setPhotoSort] = useState('newest');
  const [photoSearch, setPhotoSearch] = useState('');
  const [photoSlidePage, setPhotoSlidePage] = useState(0);
  const [isGalleryPaused, setIsGalleryPaused] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [lightboxAlbumIdx, setLightboxAlbumIdx] = useState(0);

  const [activeVideoCategory, setActiveVideoCategory] = useState('Semua');
  const [videoSort, setVideoSort] = useState('newest');
  const [autoVideoMeta, setAutoVideoMeta] = useState({});

  const catScrollRef = useRef(null);
  const galleryTouchStartX = useRef(null);
  const lightboxTouchStartX = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const photosPerSlide = isDesktopGrid
    ? DESKTOP_PHOTOS_PER_SLIDE
    : MOBILE_PHOTOS_PER_SLIDE;

  // Sesuaikan jumlah foto per slide saat ukuran layar berubah (desktop 3x2 vs mobile 2x1)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    const handleChange = (event) => setIsDesktopGrid(event.matches);
    setIsDesktopGrid(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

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

  // Filter & sortir foto (mendukung urutan tanggal Terbaru / Terlama)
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
        String(item.category || '').toLowerCase().includes(q) ||
        String(item.date || '').toLowerCase().includes(q) ||
        formatGalleryDateId(item.date).toLowerCase().includes(q)
      );
    });

    return sortGalleryPhotos(list, photoSort);
  }, [photos, activeCategory, photoSearch, photoSort]);

  const hasActivePhotoFilter =
    activeCategory !== 'Semua' ||
    photoSort !== 'newest' ||
    photoSearch.trim() !== '';

  // Kelompokkan foto per slide: desktop 3x2 (6 foto), mobile 2x2 (4 foto)
  const photoSlides = useMemo(() => {
    const pages = [];
    for (let i = 0; i < filteredItems.length; i += photosPerSlide) {
      pages.push(filteredItems.slice(i, i + photosPerSlide));
    }
    return pages;
  }, [filteredItems, photosPerSlide]);

  const totalPhotoSlides = photoSlides.length;
  const safePhotoSlide = Math.min(
    photoSlidePage,
    Math.max(0, totalPhotoSlides - 1)
  );

  // Reset ke slide pertama saat filter/sortir/pencarian berubah
  useEffect(() => {
    setPhotoSlidePage(0);
  }, [activeCategory, photoSort, photoSearch]);

  const goPrevPhotoSlide = () => {
    if (totalPhotoSlides <= 1) return;
    setPhotoSlidePage(
      (prev) => (prev - 1 + totalPhotoSlides) % totalPhotoSlides
    );
  };

  const goNextPhotoSlide = () => {
    if (totalPhotoSlides <= 1) return;
    setPhotoSlidePage((prev) => (prev + 1) % totalPhotoSlides);
  };

  // Auto-slide galeri foto (berhenti sementara saat kursor di atas foto atau lightbox terbuka)
  useEffect(() => {
    if (totalPhotoSlides <= 1 || isGalleryPaused || lightboxIndex !== null) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setPhotoSlidePage((prev) => (prev + 1) % totalPhotoSlides);
    }, GALLERY_AUTO_SLIDE_MS);

    return () => window.clearInterval(timer);
  }, [totalPhotoSlides, isGalleryPaused, lightboxIndex, safePhotoSlide]);

  const handleGalleryTouchStart = (event) => {
    galleryTouchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleGalleryTouchEnd = (event) => {
    if (galleryTouchStartX.current === null || totalPhotoSlides <= 1) return;
    const endX =
      event.changedTouches[0]?.clientX ?? galleryTouchStartX.current;
    const delta = endX - galleryTouchStartX.current;
    galleryTouchStartX.current = null;
    if (delta > 45) goPrevPhotoSlide();
    else if (delta < -45) goNextPhotoSlide();
  };

  const resetPhotoFilters = () => {
    setActiveCategory('Semua');
    setPhotoSort('newest');
    setPhotoSearch('');
    setPhotoSlidePage(0);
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
  const currentItem = isLightboxOpen ? filteredItems[lightboxIndex] : null;
  const currentAlbumImages = currentItem ? getAlbumImages(currentItem) : [];
  const hasMultipleAlbumPhotos = currentAlbumImages.length > 1;
  const safeAlbumIdx = Math.min(
    lightboxAlbumIdx,
    Math.max(0, currentAlbumImages.length - 1)
  );
  const activeLightboxImage =
    currentAlbumImages[safeAlbumIdx] || currentItem?.image || '';

  const openLightbox = (index) => {
    setLightboxIndex(index);
    setLightboxAlbumIdx(0);
  };
  const closeLightbox = () => {
    setLightboxIndex(null);
    setLightboxAlbumIdx(0);
  };

  const showPrev = () => {
    if (hasMultipleAlbumPhotos) {
      setLightboxAlbumIdx(
        (prev) =>
          (prev - 1 + currentAlbumImages.length) % currentAlbumImages.length
      );
      return;
    }
    setLightboxIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + filteredItems.length) % filteredItems.length
    );
    setLightboxAlbumIdx(0);
  };

  const showNext = () => {
    if (hasMultipleAlbumPhotos) {
      setLightboxAlbumIdx((prev) => (prev + 1) % currentAlbumImages.length);
      return;
    }
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredItems.length
    );
    setLightboxAlbumIdx(0);
  };

  const handleLightboxTouchStart = (event) => {
    lightboxTouchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleLightboxTouchEnd = (event) => {
    if (lightboxTouchStartX.current === null) return;
    const endX =
      event.changedTouches[0]?.clientX ?? lightboxTouchStartX.current;
    const delta = endX - lightboxTouchStartX.current;
    lightboxTouchStartX.current = null;
    if (delta > 45) showPrev();
    else if (delta < -45) showNext();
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
  }, [
    isLightboxOpen,
    filteredItems.length,
    hasMultipleAlbumPhotos,
    currentAlbumImages.length,
  ]);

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
              {/* Baris Kategori Horizontal + Tombol Geser (sembunyikan di mobile agar ringkas) */}
              <div className="relative hidden min-w-0 flex-1 items-center gap-1.5 sm:flex">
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

              {/* Kontrol Cari & Sortir (tampil di mobile & desktop) */}
              <div className="flex items-center gap-2">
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

            {/* Info jumlah hasil, indikator slide, & tombol reset (tablet & desktop saja) */}
            <div className="mt-2.5 hidden flex-wrap items-center justify-between gap-2 border-t border-[#EEF8EF] pt-2.5 text-[11px] text-slate-500 sm:flex">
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

              <div className="flex flex-wrap items-center gap-2">
                {totalPhotoSlides > 1 && (
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D5EBD7] bg-[#F7FBF7] px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                    <button
                      type="button"
                      onClick={goPrevPhotoSlide}
                      aria-label="Slide foto sebelumnya"
                      className="flex h-5 w-5 items-center justify-center rounded-full text-[#37853F] transition-colors hover:bg-[#EEF8EF] cursor-pointer"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <span>
                      Slide{' '}
                      <strong className="text-[#37853F]">
                        {safePhotoSlide + 1}
                      </strong>{' '}
                      / {totalPhotoSlides}
                    </span>
                    <button
                      type="button"
                      onClick={goNextPhotoSlide}
                      aria-label="Slide foto berikutnya"
                      className="flex h-5 w-5 items-center justify-center rounded-full text-[#37853F] transition-colors hover:bg-[#EEF8EF] cursor-pointer"
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>
                )}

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
            </div>
          </nav>

          {/* Photo Grid Carousel: 3 Kolom x 2 Baris (desktop) / 2x2 (mobile), auto-slide */}
          {filteredItems.length > 0 ? (
            <div
              className="mt-8"
              onMouseEnter={() => setIsGalleryPaused(true)}
              onMouseLeave={() => setIsGalleryPaused(false)}
            >
              <div
                onTouchStart={handleGalleryTouchStart}
                onTouchEnd={handleGalleryTouchEnd}
                className="-mx-1 overflow-hidden px-1 py-2"
              >
                <div
                  className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    transform: `translate3d(-${safePhotoSlide * 100}%, 0, 0)`,
                  }}
                >
                  {photoSlides.map((slideItems, pageIdx) => (
                    <div
                      key={pageIdx}
                      className="grid w-full shrink-0 grid-cols-2 gap-3.5 px-0.5 sm:gap-6 lg:grid-cols-3"
                    >
                      {slideItems.map((item, localIdx) => {
                        const globalIdx = pageIdx * photosPerSlide + localIdx;
                        const albumImages = getAlbumImages(item);
                        const coverImage = albumImages[0] || item.image;
                        const photoCount = albumImages.length;

                        return (
                          <figure
                            key={item.id || globalIdx}
                            className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#D5EBD7] bg-white shadow-md shadow-[#37853F]/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#4FC359] hover:shadow-xl hover:shadow-[#37853F]/12"
                          >
                            <button
                              type="button"
                              onClick={() => openLightbox(globalIdx)}
                              className="flex h-full w-full flex-col text-left cursor-pointer focus:outline-none"
                              aria-label={`Perbesar foto ${item.title}`}
                            >
                              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEF8EF]">
                                <img
                                  src={normalizeImageUrl(coverImage)}
                                  alt={item.title}
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                  onError={(event) =>
                                    handleImageErrorWithDriveFallback(
                                      event,
                                      coverImage
                                    )
                                  }
                                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#1D4B22]/75 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-85" />

                                <span className="absolute top-2.5 left-2.5 rounded-full border border-[#D0B566]/65 bg-[#25612B]/80 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md sm:top-3.5 sm:left-3.5 sm:px-3 sm:py-1 sm:text-[11px]">
                                  {item.category}
                                </span>

                                {photoCount > 1 && (
                                  <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-white/30 bg-[#102913]/75 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md sm:top-3.5 sm:right-3.5 sm:px-2.5 sm:py-1 sm:text-[11px]">
                                    <Images
                                      size={11}
                                      className="text-[#D0B566]"
                                    />
                                    {photoCount} Foto
                                  </span>
                                )}

                                <span className="absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100 sm:h-9 sm:w-9">
                                  <Expand size={15} />
                                </span>
                              </div>

                              <figcaption className="flex flex-1 flex-col p-3.5 sm:p-5">
                                {item.date && (
                                  <span className="mb-1 inline-flex items-center gap-1 text-[10px] font-semibold text-[#8E732B] sm:text-[11px]">
                                    <Calendar size={11} className="shrink-0" />
                                    {formatGalleryDateId(item.date)}
                                  </span>
                                )}
                                <h2 className="line-clamp-2 text-xs font-bold text-slate-900 transition-colors group-hover:text-[#37853F] sm:text-base">
                                  {item.title}
                                </h2>
                                {item.description && (
                                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-600 sm:mt-1.5 sm:text-sm">
                                    {item.description}
                                  </p>
                                )}
                              </figcaption>
                            </button>
                          </figure>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              {/* Kontrol Slide Bawah (muncul jika lebih dari 1 slide) */}
              {totalPhotoSlides > 1 && (
                <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl border border-[#D5EBD7] bg-[#F9FDF9] px-3 py-2.5 sm:mt-6 sm:px-5 sm:py-3">
                  <button
                    type="button"
                    onClick={goPrevPhotoSlide}
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-full border border-[#D5EBD7] bg-white px-3 py-2 text-xs font-semibold text-[#37853F] transition-colors hover:border-[#37853F] hover:bg-[#EEF8EF] cursor-pointer sm:px-4"
                  >
                    <ChevronLeft size={15} />
                    <span className="hidden sm:inline">Sebelumnya</span>
                  </button>

                  {/* Mobile: teks ringkas Slide X / Y; Desktop: tombol angka slide */}
                  <span className="text-xs font-semibold text-slate-600 sm:hidden">
                    Slide{' '}
                    <strong className="text-[#37853F]">
                      {safePhotoSlide + 1}
                    </strong>{' '}
                    / {totalPhotoSlides}
                  </span>

                  <div className="hidden flex-wrap items-center justify-center gap-1.5 sm:flex">
                    {photoSlides.map((_, idx) => {
                      const isActive = idx === safePhotoSlide;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setPhotoSlidePage(idx)}
                          aria-label={`Buka slide foto ${idx + 1}`}
                          className={`flex h-8 min-w-8 items-center justify-center rounded-full px-2.5 text-xs font-bold transition-all cursor-pointer ${
                            isActive
                              ? 'bg-gradient-to-r from-[#37853F] to-[#4FC359] text-white shadow-sm'
                              : 'border border-[#D5EBD7] bg-white text-slate-600 hover:border-[#4FC359] hover:text-[#37853F]'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={goNextPhotoSlide}
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-full bg-gradient-to-r from-[#37853F] to-[#4FC359] px-3 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:brightness-105 cursor-pointer sm:px-4"
                  >
                    <span className="hidden sm:inline">Berikutnya</span>
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}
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

            {(hasMultipleAlbumPhotos || filteredItems.length > 1) && (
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
              className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#D0B566]/45 bg-white shadow-2xl sm:rounded-3xl"
            >
              <div
                onTouchStart={handleLightboxTouchStart}
                onTouchEnd={handleLightboxTouchEnd}
                className="relative flex min-h-0 flex-1 items-center justify-center bg-[#0D2110]"
              >
                <img
                  key={activeLightboxImage}
                  src={normalizeImageUrl(activeLightboxImage)}
                  alt={`${currentItem.title}${hasMultipleAlbumPhotos ? ` (${safeAlbumIdx + 1}/${currentAlbumImages.length})` : ''}`}
                  referrerPolicy="no-referrer"
                  onError={(event) =>
                    handleImageErrorWithDriveFallback(
                      event,
                      activeLightboxImage
                    )
                  }
                  className="max-h-[56dvh] w-full object-contain sm:max-h-[62dvh]"
                />
              </div>

              {/* Strip Thumbnail Album jika kartu memiliki lebih dari 1 foto */}
              {hasMultipleAlbumPhotos && (
                <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-white/10 bg-[#102913] px-4 py-2.5">
                  {currentAlbumImages.map((imgUrl, idx) => {
                    const isCurrent = idx === safeAlbumIdx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setLightboxAlbumIdx(idx)}
                        aria-label={`Lihat foto ke-${idx + 1} di album ini`}
                        className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                          isCurrent
                            ? 'border-[#D0B566] opacity-100 ring-2 ring-[#D0B566]/40'
                            : 'border-transparent opacity-60 hover:opacity-95'
                        }`}
                      >
                        <img
                          src={normalizeImageUrl(imgUrl, { width: 320 })}
                          alt=""
                          referrerPolicy="no-referrer"
                          onError={(event) =>
                            handleImageErrorWithDriveFallback(event, imgUrl)
                          }
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-col justify-between gap-3 border-t border-[#EEF8EF] bg-white p-4 sm:flex-row sm:items-center sm:p-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold tracking-[0.18em] text-[#B39644] uppercase">
                      {currentItem.category}
                    </span>
                    {currentItem.date && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF7EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#8E732B]">
                        <Calendar size={11} />
                        {formatGalleryDateId(currentItem.date)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-0.5 text-base font-bold text-slate-900 sm:text-lg">
                    {currentItem.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {currentItem.description}
                  </p>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                  {(hasMultipleAlbumPhotos || filteredItems.length > 1) && (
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
                    {hasMultipleAlbumPhotos
                      ? `Foto ${safeAlbumIdx + 1} / ${currentAlbumImages.length}`
                      : `${lightboxIndex + 1} / ${filteredItems.length}`}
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
