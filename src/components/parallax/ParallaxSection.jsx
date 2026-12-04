import { useSectionParallax } from '@/hooks/useParallax';

export default function ParallaxSection({
  image,
  alt = '',
  speed = 0.28,
  scale = 1.15,
  overlayClassName = 'bg-gradient-to-b from-slate-950/75 via-slate-950/55 to-slate-950/90',
  className = '',
  id,
  children,
}) {
  const { containerRef, targetRef } = useSectionParallax({
    speed,
    scale,
    maxOffset: 110,
  });

  return (
    <section
      id={id}
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        ref={targetRef}
        aria-hidden="true"
        className="parallax-gpu pointer-events-none absolute -inset-y-36 inset-x-0 z-0"
      >
        <img
          src={image}
          alt={alt}
          className="h-full w-full object-cover object-center"
        />
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 ${overlayClassName}`}
      />

      <div className="relative z-20 w-full">{children}</div>
    </section>
  );
}
