import { ArrowRight, ArrowUpRight, Images, Youtube } from 'lucide-react';
import Container from '@/components/common/Container';
import Button from '@/components/common/Button';
import { TransitionLink as Link } from '@/components/common/TransitionLink';
import ParallaxLayer from '@/components/parallax/ParallaxLayer';
import RevealOnScroll from '@/components/parallax/RevealOnScroll';
import { useSiteContent } from '@/context/ContentContext';
import {
  getAlbumImages,
  handleImageErrorWithDriveFallback,
  normalizeImageUrl,
} from '@/utils/imageUrl';
import { sortGalleryPhotos } from '@/utils/galleryDate';

export default function GalleryPreviewSection() {
  const { content } = useSiteContent();
  const gallery = content.gallery || {};
  const previewText = content.home?.galleryPreview || {};
  const eyebrow = previewText.eyebrow || 'Galeri Kegiatan';
  const title =
    previewText.title || "Suasana Belajar & Kebersamaan di Sahabat Qur'an";
  const description =
    previewText.description ||
    'Intip potret kegiatan Tahsin, Pesantren Tahfizh, dan PKBM bersama para santri serta pengajar di lingkungan yang hangat dan beradab.';
  const buttonText = previewText.buttonText || 'Lihat Semua Galeri';
  const bottomPrompt =
    previewText.bottomPrompt ||
    'Ingin melihat dokumentasi lengkap per kategori dan video kegiatan?';
  const bottomButtonText =
    previewText.bottomButtonText || 'Jelajahi Halaman Galeri';

  const allPhotos = sortGalleryPhotos(
    (gallery.photos || []).filter((item) => getAlbumImages(item).length > 0),
    'newest'
  );
  const totalPhotosCount = allPhotos.reduce(
    (sum, item) => sum + getAlbumImages(item).length,
    0
  );
  const videoCount = (gallery.videos || []).length;

  if (!allPhotos.length) return null;

  const previewPhotos = allPhotos.slice(0, 6);
  const remainingCount = Math.max(0, allPhotos.length - previewPhotos.length);

  // Untuk mobile: 1 grup kolase ringkas (1 foto utama + maksimal 3 foto kecil sejajar)
  const mobileLeadPhoto = allPhotos[0];
  const mobileSubPhotos = allPhotos.slice(1, 4);
  const mobileRemainingCount = Math.max(0, allPhotos.length - 4);

  return (
    <section
      id="galeri-beranda"
      className="relative overflow-hidden border-t border-[#D5EBD7] bg-gradient-to-b from-white via-[#F6FBF6] to-white py-16 sm:py-24 lg:py-28"
    >
      {/* Ambient Parallax Accents */}
      <ParallaxLayer
        speed={-0.12}
        maxOffset={60}
        className="pointer-events-none absolute top-14 -left-24 h-72 w-72 rounded-full bg-[#4FC359]/12 blur-3xl"
      />
      <ParallaxLayer
        speed={0.1}
        maxOffset={60}
        className="pointer-events-none absolute -right-20 bottom-16 h-80 w-80 rounded-full bg-[#D0B566]/18 blur-3xl"
      />

      <Container className="relative z-10">
        {/* Header Section + Hook Tombol ke /gallery */}
        <RevealOnScroll>
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#37853F] uppercase">
                <Images size={15} className="text-[#D0B566]" />
                {eyebrow}
              </p>
              <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:mt-3 sm:text-4xl">
                {title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:mt-3 sm:text-base">
                {description}
              </p>
            </div>

            <Link
              to="/gallery"
              className="hidden shrink-0 self-start sm:inline-block md:self-auto"
            >
              <Button variant="primary" className="px-6 py-3 text-xs sm:text-sm">
                {buttonText}
                <ArrowRight size={15} />
              </Button>
            </Link>
          </div>
        </RevealOnScroll>

        {/* Mobile Only (< sm): 1 Grup Kolase Ringkas (tanpa scroll panjang) */}
        <RevealOnScroll className="mt-6 sm:hidden">
          <Link
            to="/gallery"
            aria-label="Buka seluruh galeri foto Sahabat Qur'an"
            className="group block overflow-hidden rounded-2xl border border-[#D5EBD7] bg-white p-1.5 shadow-md shadow-[#37853F]/8"
          >
            {/* Foto Utama Atas */}
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#EEF8EF]">
              <img
                src={normalizeImageUrl(mobileLeadPhoto.image)}
                alt={mobileLeadPhoto.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={(event) =>
                  handleImageErrorWithDriveFallback(event, mobileLeadPhoto.image)
                }
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#163D1B]/80 via-transparent to-transparent" />
              {mobileLeadPhoto.category && (
                <span className="absolute top-2.5 left-2.5 rounded-full border border-[#D0B566]/65 bg-[#25612B]/80 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                  {mobileLeadPhoto.category}
                </span>
              )}
              <span className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md">
                <ArrowUpRight size={14} />
              </span>
              <p className="absolute right-3 bottom-2.5 left-3 line-clamp-1 text-xs font-bold text-white">
                {mobileLeadPhoto.title}
              </p>
            </div>

            {/* Baris Foto Pendamping Sejajar (1 grup compact) */}
            {mobileSubPhotos.length > 0 && (
              <div
                className={`mt-1.5 grid gap-1.5 ${
                  mobileSubPhotos.length === 1
                    ? 'grid-cols-1'
                    : mobileSubPhotos.length === 2
                      ? 'grid-cols-2'
                      : 'grid-cols-3'
                }`}
              >
                {mobileSubPhotos.map((photo, idx) => {
                  const isLastTile =
                    idx === mobileSubPhotos.length - 1 &&
                    mobileRemainingCount > 0;
                  return (
                    <div
                      key={photo.id || idx}
                      className="relative aspect-square overflow-hidden rounded-lg bg-[#EEF8EF]"
                    >
                      <img
                        src={normalizeImageUrl(photo.image)}
                        alt={photo.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={(event) =>
                          handleImageErrorWithDriveFallback(event, photo.image)
                        }
                        className="h-full w-full object-cover"
                      />
                      {isLastTile && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#163D1B]/72 text-white backdrop-blur-[1px]">
                          <span className="font-serif text-xl font-bold italic text-[#D0B566]">
                            +{mobileRemainingCount}
                          </span>
                          <span className="text-[10px] font-semibold">
                            Lainnya
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Link>
        </RevealOnScroll>

        {/* Tablet & Desktop (sm+): Grid Cuplikan Foto Gallery */}
        <div className="mt-10 hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          {previewPhotos.map((item, idx) => {
            const isLastWithMore =
              idx === previewPhotos.length - 1 && remainingCount > 0;
            const albumCount = getAlbumImages(item).length;

            return (
              <RevealOnScroll key={item.id || idx} delay={(idx % 3) * 80}>
                <Link
                  to="/gallery"
                  aria-label={`Lihat ${item.title} di halaman Galeri`}
                  className="group relative block overflow-hidden rounded-2xl border border-[#D5EBD7] bg-white shadow-md shadow-[#37853F]/5 transition-all duration-300 hover:-translate-y-1 hover:border-[#4FC359] hover:shadow-xl hover:shadow-[#37853F]/14"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEF8EF]">
                    <img
                      src={normalizeImageUrl(getAlbumImages(item)[0])}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(event) =>
                        handleImageErrorWithDriveFallback(
                          event,
                          getAlbumImages(item)[0]
                        )
                      }
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
                    />

                    {/* Overlay gradasi halus agar teks selalu terbaca jelas */}
                    <div
                      className={`absolute inset-0 transition-opacity duration-300 ${
                        isLastWithMore
                          ? 'bg-gradient-to-t from-[#163D1B]/90 via-[#163D1B]/55 to-[#163D1B]/35'
                          : 'bg-gradient-to-t from-[#163D1B]/85 via-[#163D1B]/18 to-transparent opacity-85 group-hover:opacity-95'
                      }`}
                    />

                    {/* Badge Kategori + Jumlah Foto Album */}
                    <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5">
                      {item.category && (
                        <span className="rounded-full border border-[#D0B566]/65 bg-[#25612B]/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                          {item.category}
                        </span>
                      )}
                      {albumCount > 1 && !isLastWithMore && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-[#102913]/75 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                          <Images size={11} className="text-[#D0B566]" />
                          {albumCount}
                        </span>
                      )}
                    </div>

                    {/* Ikon Panah Hook di Pojok Kanan Atas */}
                    <span className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md transition-all duration-300 group-hover:border-[#D0B566] group-hover:bg-[#D0B566] group-hover:text-[#1D3B1F]">
                      <ArrowUpRight size={15} />
                    </span>

                    {/* Jika masih ada foto lebih dari 6, tampilkan hook +X Foto Lainnya di kartu terakhir */}
                    {isLastWithMore ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center text-white">
                        <span className="font-serif text-4xl italic text-[#D0B566]">
                          +{remainingCount}
                        </span>
                        <p className="mt-1 text-sm font-bold">
                          Foto Lainnya di Galeri
                        </p>
                        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#D0B566]/70 bg-white/15 px-4 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors group-hover:bg-[#D0B566] group-hover:text-[#1D3B1F]">
                          Buka Semua Galeri
                          <ArrowRight size={13} />
                        </span>
                      </div>
                    ) : (
                      <div className="absolute right-0 bottom-0 left-0 p-4 sm:p-5">
                        <h3 className="line-clamp-1 text-sm font-bold text-white sm:text-base">
                          {item.title}
                        </h3>
                        {item.description && (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/80">
                            {item.description}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </Link>
              </RevealOnScroll>
            );
          })}
        </div>

        {/* Bar Hook Bawah menuju Landing Page Gallery */}
        <RevealOnScroll delay={120}>
          <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#D5EBD7] bg-white px-4 py-4 shadow-sm shadow-[#37853F]/5 sm:mt-10 sm:flex-row sm:gap-4 sm:px-6 sm:py-5">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start sm:gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF8EF] px-3 py-1 text-xs font-bold text-[#25612B]">
                <Images size={13} className="text-[#37853F]" />
                {totalPhotosCount} Foto
              </span>
              {videoCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF7EC] px-3 py-1 text-xs font-bold text-[#8E732B]">
                  <Youtube size={13} className="text-[#B39644]" />
                  {videoCount} Video YouTube
                </span>
              )}
              <p className="hidden text-xs text-slate-600 sm:block sm:text-sm">
                {bottomPrompt}
              </p>
            </div>

            <Link
              to="/gallery"
              className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#37853F] to-[#4FC359] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:brightness-105 sm:w-auto"
            >
              {bottomButtonText}
              <ArrowRight size={14} />
            </Link>
          </div>
        </RevealOnScroll>
      </Container>
    </section>
  );
}
