import HeroSection from '@/components/sections/HeroSection';
import FeaturesSection from '@/components/sections/FeaturesSection';
import ShowcaseParallaxSection from '@/components/sections/ShowcaseParallaxSection';
import JourneySection from '@/components/sections/JourneySection';
import GalleryPreviewSection from '@/components/sections/GalleryPreviewSection';
import CtaSection from '@/components/sections/CtaSection';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function HomePage() {
  useDocumentTitle('Beranda');

  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <ShowcaseParallaxSection />
      <JourneySection />
      <GalleryPreviewSection />
      <CtaSection />
    </>
  );
}
