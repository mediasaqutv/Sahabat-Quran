import { useParallaxLayer } from '@/hooks/useParallax';

export default function ParallaxLayer({
  speed = 0.08,
  maxOffset = 72,
  className = '',
  children,
}) {
  const ref = useParallaxLayer({ speed, maxOffset });

  return (
    <div ref={ref} className={`parallax-gpu ${className}`}>
      {children}
    </div>
  );
}
