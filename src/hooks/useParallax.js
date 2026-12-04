import { useEffect, useRef, useState } from 'react';

function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Menggerakkan elemen relatif terhadap posisi section-nya di viewport
 * langsung via DOM transform (GPU translate3d) agar tetap 60fps tanpa re-render.
 */
export function useSectionParallax({ speed = 0.25, scale = 1.12, maxOffset = 180 } = {}) {
  const containerRef = useRef(null);
  const targetRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    let rafId = null;

    const update = () => {
      rafId = null;
      const container = containerRef.current;
      const target = targetRef.current;
      if (!container || !target) return;

      const rect = container.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      if (rect.bottom < -120 || rect.top > viewportHeight + 120) return;

      const elementCenter = rect.top + rect.height / 2;
      const viewportCenter = viewportHeight / 2;
      const distanceFromCenter = elementCenter - viewportCenter;

      const rawOffset = -distanceFromCenter * speed;
      const clampedOffset = Math.max(-maxOffset, Math.min(maxOffset, rawOffset));

      target.style.transform = `translate3d(0, ${clampedOffset.toFixed(2)}px, 0) scale(${scale})`;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [speed, scale, maxOffset]);

  return { containerRef, targetRef };
}

/**
 * Parallax layer ringan untuk elemen melayang (card, orb, aksen, teks).
 */
export function useParallaxLayer({ speed = 0.12, maxOffset = 80 } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    let rafId = null;

    const update = () => {
      rafId = null;
      const el = ref.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      if (rect.bottom < -100 || rect.top > viewportHeight + 100) return;

      const centerOffset = rect.top + rect.height / 2 - viewportHeight / 2;
      const raw = centerOffset * speed;
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, raw));

      el.style.transform = `translate3d(0, ${clamped.toFixed(2)}px, 0)`;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [speed, maxOffset]);

  return ref;
}

/**
 * Mengembalikan progress scroll halaman (0 - 1) dan status apakah halaman sudah discroll.
 */
export function useScrollMetrics() {
  const [metrics, setMetrics] = useState({ progress: 0, scrolled: false });

  useEffect(() => {
    let rafId = null;

    const update = () => {
      rafId = null;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      const scrolled = scrollTop > 24;

      setMetrics((prev) =>
        Math.abs(prev.progress - progress) > 0.002 || prev.scrolled !== scrolled
          ? { progress, scrolled }
          : prev
      );
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return metrics;
}
