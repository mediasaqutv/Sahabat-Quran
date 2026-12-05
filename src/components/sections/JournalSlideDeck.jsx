import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  handleImageErrorWithDriveFallback,
  normalizeImageUrl,
} from '@/utils/imageUrl';

const FLIP_DURATION_MS = 780;

const SIDE_FAN_SLOTS = [
  {
    key: 'left-outer',
    offset: -2,
    style: {
      transform: 'translate3d(-11%, 0, -34px) rotateY(22deg) scale(0.88)',
      zIndex: 10,
      opacity: 0.82,
    },
  },
  {
    key: 'left-inner',
    offset: -1,
    style: {
      transform: 'translate3d(-6%, 0, -8px) rotateY(14deg) scale(0.94)',
      zIndex: 20,
      opacity: 0.94,
    },
  },
  {
    key: 'right-inner',
    offset: 1,
    style: {
      transform: 'translate3d(6%, 0, -8px) rotateY(-14deg) scale(0.94)',
      zIndex: 20,
      opacity: 0.94,
    },
  },
  {
    key: 'right-outer',
    offset: 2,
    style: {
      transform: 'translate3d(11%, 0, -34px) rotateY(-22deg) scale(0.88)',
      zIndex: 10,
      opacity: 0.82,
    },
  },
];

export default function JournalSlideDeck({
  slides,
  activeIndex,
  onSelect,
  onPrev,
  onNext,
}) {
  const touchStartX = useRef(null);
  const currentDisplayedRef = useRef(activeIndex);
  const timerRef = useRef(null);

  const [settledIndex, setSettledIndex] = useState(activeIndex);
  const [flipState, setFlipState] = useState(null);

  const total = slides.length;

  // Picu transisi 3D flip halaman secara mulus tanpa lompatan frame
  useEffect(() => {
    const fromIdx = currentDisplayedRef.current;
    if (fromIdx === activeIndex) return undefined;

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const forwardSteps = (activeIndex - fromIdx + total) % total;
    const direction = forwardSteps <= total / 2 ? 'next' : 'prev';

    setFlipState({
      fromIndex: fromIdx,
      toIndex: activeIndex,
      direction,
      key: `${fromIdx}-${activeIndex}-${Date.now()}`,
    });

    currentDisplayedRef.current = activeIndex;

    timerRef.current = window.setTimeout(() => {
      setSettledIndex(activeIndex);
      setFlipState(null);
      timerRef.current = null;
    }, FLIP_DURATION_MS);

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [activeIndex, total]);

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;

    if (delta > 36) onPrev();
    else if (delta < -36) onNext();
  };

  const isFlipping = Boolean(flipState);
  const fromSlide = isFlipping ? slides[flipState.fromIndex] : slides[settledIndex];
  const toSlide = isFlipping ? slides[flipState.toIndex] : slides[settledIndex];

  // Tentukan gambar dasar sisi kiri & kanan agar 100% mulus sebelum dan sesudah lembar mendarat
  const leftBaseSlide =
    isFlipping && flipState.direction === 'next' ? fromSlide : toSlide;
  const rightBaseSlide =
    isFlipping && flipState.direction === 'prev' ? fromSlide : toSlide;

  const activeSlide = slides[activeIndex];

  return (
    <div className="w-full select-none">
      {/* 3D Journal Fan & Smooth Page-Turn Stage */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative flex h-[250px] w-full items-center justify-center sm:h-[340px]"
        style={{ perspective: '1350px' }}
      >
        <div
          className="relative h-[230px] w-[92%] sm:h-[315px] sm:w-[92%]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Fanned Side Book Pages peeking cleanly behind center spread */}
          {SIDE_FAN_SLOTS.map((slot) => {
            const slideIdx = (activeIndex + slot.offset + total * 2) % total;
            const slide = slides[slideIdx];
            const isOuter = Math.abs(slot.offset) === 2;

            return (
              <button
                key={slot.key}
                type="button"
                onClick={() => onSelect(slideIdx)}
                aria-label={`Tampilkan foto ${slide.label}`}
                style={{
                  ...slot.style,
                  transition:
                    'transform 780ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms ease',
                }}
                className="parallax-gpu absolute inset-0 overflow-hidden rounded-2xl border border-white/35 bg-[#1B4A21] shadow-xl shadow-black/35 cursor-pointer focus:outline-none"
              >
                <img
                  src={normalizeImageUrl(slide.image)}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={(event) =>
                    handleImageErrorWithDriveFallback(event, slide.image)
                  }
                  className="h-full w-full object-cover object-center transition-opacity duration-500"
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 ${
                    isOuter ? 'bg-black/35' : 'bg-black/18'
                  }`}
                />
              </button>
            );
          })}

          {/* Center Book Spread (Left & Right halves stay rock-steady while the leaf flips over) */}
          <div
            style={{
              transform: 'translate3d(0%, 0, 48px)',
              zIndex: 40,
              transformStyle: 'preserve-3d',
            }}
            className="parallax-gpu absolute inset-0 rounded-2xl border border-[#D0B566]/80 bg-[#1B4A21] shadow-2xl shadow-black/45"
          >
            {/* Left Static Base Half */}
            <div className="absolute top-0 right-1/2 bottom-0 left-0 overflow-hidden rounded-l-2xl">
              <img
                src={normalizeImageUrl(leftBaseSlide.image)}
                alt={leftBaseSlide.label}
                referrerPolicy="no-referrer"
                onError={(event) =>
                  handleImageErrorWithDriveFallback(event, leftBaseSlide.image)
                }
                className="h-full w-[200%] max-w-none object-cover object-center"
              />
              {isFlipping && flipState.direction === 'prev' && (
                <div className="animate-journal-shadow pointer-events-none absolute inset-0 bg-gradient-to-l from-black/50 via-black/15 to-transparent" />
              )}
            </div>

            {/* Right Static Base Half */}
            <div className="absolute top-0 right-0 bottom-0 left-1/2 overflow-hidden rounded-r-2xl">
              <img
                src={normalizeImageUrl(rightBaseSlide.image)}
                alt={rightBaseSlide.label}
                referrerPolicy="no-referrer"
                onError={(event) =>
                  handleImageErrorWithDriveFallback(event, rightBaseSlide.image)
                }
                className="h-full w-[200%] max-w-none -translate-x-1/2 object-cover object-center"
              />
              {isFlipping && flipState.direction === 'next' && (
                <div className="animate-journal-shadow pointer-events-none absolute inset-0 bg-gradient-to-r from-black/50 via-black/15 to-transparent" />
              )}
            </div>

            {/* Subtle Center Spine Fold Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 rounded-2xl"
              style={{
                background:
                  'linear-gradient(90deg, transparent 46%, rgba(0, 0, 0, 0.2) 49.5%, rgba(255, 255, 255, 0.16) 50.5%, transparent 54%)',
              }}
            />

            {/* Bottom Gradient & Active Caption */}
            <div className="pointer-events-none absolute inset-0 z-10 rounded-2xl bg-gradient-to-t from-[#133617]/85 via-transparent to-transparent" />
            <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 p-3.5">
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#D0B566]">
                0{activeIndex + 1} / 0{total}
              </p>
              <p className="mt-0.5 text-xs font-bold text-white sm:text-sm">
                {activeSlide.label}
              </p>
            </div>

            {/* 3D Turning Page Leaf (GPU pure-transform, zero frame jump on land) */}
            {isFlipping && (
              <div
                key={flipState.key}
                aria-hidden="true"
                style={{
                  transform: 'translateZ(2px)',
                  transformStyle: 'preserve-3d',
                }}
                className="pointer-events-none absolute inset-0 z-30"
              >
                {flipState.direction === 'next' ? (
                  <div
                    style={{
                      transformOrigin: 'left center',
                      transformStyle: 'preserve-3d',
                    }}
                    className="animate-journal-flip-next absolute top-0 right-0 bottom-0 left-1/2"
                  >
                    {/* Front face: right half of outgoing page */}
                    <div
                      style={{ backfaceVisibility: 'hidden' }}
                      className="absolute inset-0 overflow-hidden rounded-r-2xl shadow-2xl"
                    >
                      <img
                        src={normalizeImageUrl(fromSlide.image)}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={(event) =>
                          handleImageErrorWithDriveFallback(
                            event,
                            fromSlide.image
                          )
                        }
                        className="h-full w-[200%] max-w-none -translate-x-1/2 object-cover object-center"
                      />
                      <div className="animate-journal-shadow absolute inset-0 bg-gradient-to-l from-black/25 via-transparent to-black/35" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#133617]/80 via-transparent to-transparent" />
                    </div>

                    {/* Back face: left half of incoming page */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                      className="absolute inset-0 overflow-hidden rounded-l-2xl shadow-2xl"
                    >
                      <img
                        src={normalizeImageUrl(toSlide.image)}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={(event) =>
                          handleImageErrorWithDriveFallback(
                            event,
                            toSlide.image
                          )
                        }
                        className="h-full w-[200%] max-w-none object-cover object-center"
                      />
                      <div className="animate-journal-shadow absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/35" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#133617]/80 via-transparent to-transparent" />
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      transformOrigin: 'right center',
                      transformStyle: 'preserve-3d',
                    }}
                    className="animate-journal-flip-prev absolute top-0 right-1/2 bottom-0 left-0"
                  >
                    {/* Front face: left half of outgoing page */}
                    <div
                      style={{ backfaceVisibility: 'hidden' }}
                      className="absolute inset-0 overflow-hidden rounded-l-2xl shadow-2xl"
                    >
                      <img
                        src={normalizeImageUrl(fromSlide.image)}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={(event) =>
                          handleImageErrorWithDriveFallback(
                            event,
                            fromSlide.image
                          )
                        }
                        className="h-full w-[200%] max-w-none object-cover object-center"
                      />
                      <div className="animate-journal-shadow absolute inset-0 bg-gradient-to-r from-black/25 via-transparent to-black/35" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#133617]/80 via-transparent to-transparent" />
                    </div>

                    {/* Back face: right half of incoming page */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                      className="absolute inset-0 overflow-hidden rounded-r-2xl shadow-2xl"
                    >
                      <img
                        src={normalizeImageUrl(toSlide.image)}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={(event) =>
                          handleImageErrorWithDriveFallback(
                            event,
                            toSlide.image
                          )
                        }
                        className="h-full w-[200%] max-w-none -translate-x-1/2 object-cover object-center"
                      />
                      <div className="animate-journal-shadow absolute inset-0 bg-gradient-to-l from-black/20 via-transparent to-black/35" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#133617]/80 via-transparent to-transparent" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Circular Controls Bar beneath the Journal Deck */}
      <div className="mt-3 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Foto sebelumnya"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white text-[#25612B] shadow-md transition-transform active:scale-95 hover:bg-[#D0B566] cursor-pointer"
        >
          <ChevronLeft size={17} />
        </button>

        <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-3.5 py-2 backdrop-blur-md">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => onSelect(idx)}
              aria-label={`Pilih foto ${slide.label}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === activeIndex
                  ? 'w-7 bg-[#D0B566]'
                  : 'w-1.5 bg-white/45 hover:bg-white/80'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onNext}
          aria-label="Foto berikutnya"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white text-[#25612B] shadow-md transition-transform active:scale-95 hover:bg-[#D0B566] cursor-pointer"
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  );
}
