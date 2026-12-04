import { ArrowRight, BookOpen, MessageCircle } from 'lucide-react';
import Container from '@/components/common/Container';
import Button from '@/components/common/Button';
import ParallaxSection from '@/components/parallax/ParallaxSection';
import ParallaxLayer from '@/components/parallax/ParallaxLayer';
import HeroPhotoSlider from '@/components/sections/HeroPhotoSlider';
import { getWhatsAppUrl } from '@/data/contact';
import heroBg from '@/assets/images/hero-bg.jpg';

export default function HeroSection() {
  return (
    <ParallaxSection
      id="hero"
      image={heroBg}
      alt="Latar pegunungan berkabut saat fajar"
      speed={0.35}
      scale={1.18}
      className="flex min-h-screen items-center pt-28 pb-16 lg:pt-24"
      overlayClassName="bg-gradient-to-br from-[#25612B]/90 via-[#37853F]/82 to-[#4FC359]/74"
    >
      {/* Ambient floating glow layers */}
      <ParallaxLayer
        speed={-0.16}
        maxOffset={90}
        className="pointer-events-none absolute -top-10 left-1/4 -z-10 h-72 w-72 rounded-full bg-[#D0B566]/25 blur-3xl sm:h-96 sm:w-96"
      />
      <ParallaxLayer
        speed={0.14}
        maxOffset={80}
        className="pointer-events-none absolute -bottom-12 right-10 -z-10 h-64 w-64 rounded-full bg-white/15 blur-3xl"
      />

      <Container className="relative text-left">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Hero Copy */}
          <ParallaxLayer
            speed={-0.07}
            maxOffset={50}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D0B566]/65 bg-white/12 px-4 py-1.5 text-xs font-semibold tracking-wider text-white uppercase backdrop-blur-md">
              <BookOpen size={14} className="text-[#D0B566]" />
              Lembaga Pendidikan Al-Qur’an &amp; Kesetaraan
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Membentuk Generasi Qur’ani Bersama{' '}
              <span className="font-serif font-normal italic text-[#D0B566]">
                Sahabat Qur&apos;an
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
              Menghadirkan pendidikan terpadu mulai dari Tahsin Anak-Anak &amp;
              Dewasa, Pesantren Tahfizh, hingga PKBM Paket A, B, dan C dalam
              lingkungan yang hangat, terarah, dan beradab.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-start gap-4">
              <a href="#program">
                <Button variant="gold">
                  Lihat Program Unggulan
                  <ArrowRight size={16} />
                </Button>
              </a>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="glass">
                  <MessageCircle size={16} />
                  Chat Admin
                </Button>
              </a>
            </div>
          </ParallaxLayer>

          {/* Right Column: Animated Photo Slider */}
          <ParallaxLayer
            speed={0.07}
            maxOffset={42}
            className="lg:col-span-5"
          >
            <HeroPhotoSlider />
          </ParallaxLayer>
        </div>
      </Container>
    </ParallaxSection>
  );
}
