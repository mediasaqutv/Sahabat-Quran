import { useEffect } from 'react';
import { usePageTransition } from '@/context/TransitionContext';
import cloudBank from '@/assets/images/cloud-bank.jpg';
import cloudWisp from '@/assets/images/cloud-wisp.jpg';

export default function PageTransitionOverlay() {
  const { phase, runId } = usePageTransition();

  useEffect(() => {
    const img1 = new Image();
    img1.src = cloudBank;
    const img2 = new Image();
    img2.src = cloudWisp;
  }, []);

  if (phase === 'idle') return null;

  const isOut = phase === 'out';

  return (
    <div
      key={runId}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
    >
      {/* Layer 1: Soft sunlit mist backdrop veil */}
      <div
        className={`parallax-gpu absolute inset-0 bg-radial from-white/95 via-[#F6FBF6]/90 to-white/85 backdrop-blur-md ${
          isOut ? 'animate-cloud-veil-out' : 'animate-cloud-veil-in'
        }`}
      />

      {/* Layer 2: Center volumetric cloudscape (fly-through zoom core) */}
      <div
        className={`parallax-gpu absolute -inset-12 ${
          isOut ? 'animate-cloud-core-out' : 'animate-cloud-core-in'
        }`}
      >
        <img
          src={cloudBank}
          alt=""
          className="h-full w-full object-cover brightness-105 contrast-95"
        />
      </div>

      {/* Layer 3: Left billowing feathered cloud bank */}
      <div
        className={`parallax-gpu cloud-mask absolute -top-20 -bottom-20 -left-1/4 w-[88vw] max-w-[1200px] ${
          isOut ? 'animate-cloud-left-out' : 'animate-cloud-left-in'
        }`}
      >
        <img
          src={cloudWisp}
          alt=""
          className="h-full w-full object-cover opacity-95 brightness-105"
        />
      </div>

      {/* Layer 4: Right billowing feathered cloud bank */}
      <div
        className={`parallax-gpu cloud-mask absolute -top-20 -right-1/4 -bottom-20 w-[88vw] max-w-[1200px] ${
          isOut ? 'animate-cloud-right-out' : 'animate-cloud-right-in'
        }`}
      >
        <img
          src={cloudBank}
          alt=""
          className="h-full w-full -scale-x-100 object-cover opacity-95 brightness-105"
        />
      </div>

      {/* Layer 5: Foreground rolling mist cloud from bottom */}
      <div
        className={`parallax-gpu cloud-mask absolute -inset-x-16 -bottom-28 h-[82vh] ${
          isOut ? 'animate-cloud-bottom-out' : 'animate-cloud-bottom-in'
        }`}
      >
        <img
          src={cloudWisp}
          alt=""
          className="h-full w-full object-cover opacity-90 brightness-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white/75 via-white/25 to-transparent" />
      </div>

      {/* Subtle warm sunlight shimmer tint */}
      <div
        className={`parallax-gpu absolute inset-0 bg-gradient-to-br from-[#D0B566]/10 via-transparent to-[#4FC359]/10 ${
          isOut ? 'animate-cloud-veil-out' : 'animate-cloud-veil-in'
        }`}
      />
    </div>
  );
}
