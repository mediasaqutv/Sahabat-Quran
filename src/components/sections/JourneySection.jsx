import Container from '@/components/common/Container';
import RevealOnScroll from '@/components/parallax/RevealOnScroll';
import { JOURNEY_STEPS } from '@/data/homeContent';

export default function JourneySection() {
  return (
    <section
      id="alur"
      className="relative scroll-mt-16 bg-gradient-to-b from-white via-[#F6FBF6] to-white py-24 sm:py-32"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Column */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <RevealOnScroll>
                <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#37853F] uppercase">
                  <span className="h-2 w-2 rounded-full bg-[#D0B566]" />
                  Alur Pendaftaran &amp; Belajar
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Langkah mudah bergabung bersama keluarga besar Sahabat Qur&apos;an
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  Setiap peserta—baik kelas Tahsin anak &amp; dewasa, santri
                  Pesantren Tahfizh, maupun warga belajar PKBM Paket A, B, dan
                  C—didampingi sejak pendaftaran hingga evaluasi hasil belajar.
                </p>
                <div className="mt-8 h-1 w-24 rounded-full bg-gradient-to-r from-[#37853F] via-[#4FC359] to-[#D0B566]" />
              </RevealOnScroll>
            </div>
          </div>

          {/* Right Scrolling Cards */}
          <div className="space-y-6 lg:col-span-7">
            {JOURNEY_STEPS.map((item, idx) => (
              <RevealOnScroll key={item.step} delay={idx * 80}>
                <div className="group relative overflow-hidden rounded-2xl border border-[#D5EBD7] bg-white p-7 shadow-sm transition-all duration-300 hover:border-[#4FC359] hover:shadow-lg hover:shadow-[#37853F]/10 sm:p-8">
                  <span className="font-serif text-4xl italic text-[#D0B566] transition-colors group-hover:text-[#37853F]">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
