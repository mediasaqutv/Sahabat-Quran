import { TransitionLink as Link } from '@/components/common/TransitionLink';
import { MessageCircle } from 'lucide-react';
import Container from '@/components/common/Container';
import Button from '@/components/common/Button';
import ParallaxSection from '@/components/parallax/ParallaxSection';
import ParallaxLayer from '@/components/parallax/ParallaxLayer';
import RevealOnScroll from '@/components/parallax/RevealOnScroll';
import { getWhatsAppUrl } from '@/data/contact';
import ctaBg from '@/assets/images/cta-bg.jpg';

export default function CtaSection() {
  return (
    <ParallaxSection
      id="daftar"
      image={ctaBg}
      alt="Danau senja dengan refleksi perbukitan berkabut"
      speed={0.28}
      scale={1.16}
      className="scroll-mt-16 py-28 sm:py-36"
      overlayClassName="bg-gradient-to-br from-[#25612B]/92 via-[#37853F]/85 to-[#4FC359]/76"
    >
      <Container className="text-center">
        <ParallaxLayer speed={-0.06} maxOffset={40}>
          <RevealOnScroll>
            <span className="inline-block rounded-full border border-[#D0B566]/70 bg-[#D0B566]/20 px-4 py-1.5 text-xs font-semibold tracking-wider text-white uppercase backdrop-blur-md">
              Pendaftaran Santri &amp; Peserta Didik
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Mulai langkah kebaikan bersama{' '}
              <span className="font-serif font-normal italic text-[#D0B566]">
                Sahabat Qur&apos;an
              </span>{' '}
              hari ini
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-white/90">
              Hubungi kami untuk informasi jadwal kelas Tahsin Anak &amp;
              Dewasa, pendaftaran Pesantren Tahfizh, maupun persyaratan PKBM
              Paket A, B, dan C.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="gold">
                  <MessageCircle size={16} />
                  Chat Admin
                </Button>
              </a>
              <Link to="/program">
                <Button variant="white">Lihat Detail Program</Button>
              </Link>
            </div>
          </RevealOnScroll>
        </ParallaxLayer>
      </Container>
    </ParallaxSection>
  );
}
