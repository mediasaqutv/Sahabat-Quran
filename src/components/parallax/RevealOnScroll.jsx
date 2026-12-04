import { useReveal } from '@/hooks/useReveal';

const DIRECTION_STYLES = {
  up: 'translate-y-8',
  down: '-translate-y-8',
  left: 'translate-x-8',
  right: '-translate-x-8',
  scale: 'scale-95',
};

export default function RevealOnScroll({
  children,
  direction = 'up',
  delay = 0,
  className = '',
}) {
  const { ref, isVisible } = useReveal();
  const hiddenTransform = DIRECTION_STYLES[direction] || DIRECTION_STYLES.up;

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        isVisible
          ? 'translate-x-0 translate-y-0 scale-100 opacity-100'
          : `${hiddenTransform} opacity-0`
      } ${className}`}
    >
      {children}
    </div>
  );
}
