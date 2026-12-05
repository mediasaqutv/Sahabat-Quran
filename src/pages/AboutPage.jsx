import Container from '@/components/common/Container';
import ParallaxHeader from '@/components/parallax/ParallaxHeader';
import ParallaxLayer from '@/components/parallax/ParallaxLayer';
import RevealOnScroll from '@/components/parallax/RevealOnScroll';
import { useSiteContent } from '@/context/ContentContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import showcaseBg from '@/assets/images/showcase-bg.jpg';

export default function AboutPage() {
  useDocumentTitle('Tentang');
  const { content } = useSiteContent();
  const { header, values } = content.about;

  return (
    <>
      <ParallaxHeader
        id="header-tentang"
        image={showcaseBg}
        badge={header.badge}
        title={header.title}
        subtitle={header.subtitle}
      />

      <section id="visi-misi" className="scroll-mt-16 bg-white py-20 sm:py-28">
        <Container>
          <div className="grid gap-6 md:grid-cols-3">
            {(values || []).map((item, idx) => (
              <ParallaxLayer
                key={item.title || idx}
                speed={idx === 1 ? -0.04 : 0.04}
                maxOffset={28}
              >
                <RevealOnScroll delay={idx * 90} className="h-full">
                  <div className="relative h-full overflow-hidden rounded-2xl border border-[#D5EBD7] bg-white p-7 shadow-md shadow-[#37853F]/5">
                    <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#37853F] via-[#4FC359] to-[#D0B566]" />
                    <h2 className="text-xl font-bold text-[#37853F]">
                      {item.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </RevealOnScroll>
              </ParallaxLayer>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
