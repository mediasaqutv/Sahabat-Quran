import { useScrollMetrics } from '@/hooks/useParallax';

export default function ScrollProgressBar() {
  const { progress } = useScrollMetrics();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-white/15"
    >
      <div
        className="h-full origin-left bg-gradient-to-r from-[#37853F] via-[#4FC359] to-[#D0B566] transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}
