import Container from '@/components/common/Container';
import ParallaxSection from '@/components/parallax/ParallaxSection';
import ParallaxLayer from '@/components/parallax/ParallaxLayer';

export default function ParallaxHeader({ id, image, badge, title, subtitle }) {
  return (
    <ParallaxSection
      id={id}
      image={image}
      speed={0.26}
      scale={1.16}
      className="flex min-h-[54vh] items-end pt-28 pb-16 sm:pb-20"
      overlayClassName="bg-gradient-to-br from-[#25612B]/92 via-[#37853F]/84 to-[#4FC359]/75"
    >
      <Container>
        <ParallaxLayer speed={-0.06} maxOffset={36}>
          {badge && (
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D0B566]/60 bg-[#D0B566]/20 px-4 py-1.5 text-xs font-semibold tracking-wider text-white uppercase backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D0B566]" />
              {badge}
            </span>
          )}
          <h1 className="mt-5 max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
              {subtitle}
            </p>
          )}
        </ParallaxLayer>
      </Container>
    </ParallaxSection>
  );
}
