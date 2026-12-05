import { Plus, Trash2 } from 'lucide-react';
import {
  Field,
  ImageUploadField,
  SectionCard,
  TextArea,
  TextInput,
} from '@/components/admin/AdminField';

export default function HomeEditor({ data, onChange }) {
  const updateHero = (field, value) =>
    onChange({ ...data, hero: { ...data.hero, [field]: value } });

  const updateSlide = (idx, field, value) => {
    const nextSlides = data.hero.slides.map((s, i) =>
      i === idx ? { ...s, [field]: value } : s
    );
    updateHero('slides', nextSlides);
  };

  const addSlide = () => {
    updateHero('slides', [
      ...data.hero.slides,
      { id: `slide-${Date.now()}`, label: 'Slide Baru', image: '' },
    ]);
  };

  const removeSlide = (idx) => {
    updateHero(
      'slides',
      data.hero.slides.filter((_, i) => i !== idx)
    );
  };

  const updateFeatures = (field, value) =>
    onChange({ ...data, features: { ...data.features, [field]: value } });

  const updateFeatureItem = (idx, field, value) => {
    const next = data.features.items.map((item, i) =>
      i === idx ? { ...item, [field]: value } : item
    );
    updateFeatures('items', next);
  };

  const updateShowcase = (field, value) =>
    onChange({ ...data, showcase: { ...data.showcase, [field]: value } });

  const updateStat = (idx, field, value) => {
    const next = data.showcase.stats.map((s, i) =>
      i === idx ? { ...s, [field]: value } : s
    );
    updateShowcase('stats', next);
  };

  const updateJourney = (field, value) =>
    onChange({ ...data, journey: { ...data.journey, [field]: value } });

  const updateStep = (idx, field, value) => {
    const next = data.journey.steps.map((s, i) =>
      i === idx ? { ...s, [field]: value } : s
    );
    updateJourney('steps', next);
  };

  const addStep = () => {
    const nextNum = String(data.journey.steps.length + 1).padStart(2, '0');
    updateJourney('steps', [
      ...data.journey.steps,
      { step: nextNum, title: 'Tahap Baru', description: '' },
    ]);
  };

  const removeStep = (idx) => {
    const next = data.journey.steps
      .filter((_, i) => i !== idx)
      .map((s, i) => ({ ...s, step: String(i + 1).padStart(2, '0') }));
    updateJourney('steps', next);
  };

  const updateCta = (field, value) =>
    onChange({ ...data, cta: { ...data.cta, [field]: value } });

  return (
    <div className="space-y-6">
      {/* 1. HERO SECTION */}
      <SectionCard
        title="1. Hero Section"
        subtitle="Judul utama, deskripsi, tombol CTA, dan foto slide background/mobile"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Badge Atas">
            <TextInput
              value={data.hero.badge}
              onChange={(e) => updateHero('badge', e.target.value)}
            />
          </Field>
          <Field label="Teks Highlight Emas">
            <TextInput
              value={data.hero.titleHighlight}
              onChange={(e) => updateHero('titleHighlight', e.target.value)}
            />
          </Field>
        </div>

        <Field label="Judul Utama (Sebelum Highlight)">
          <TextInput
            value={data.hero.titlePrefix}
            onChange={(e) => updateHero('titlePrefix', e.target.value)}
          />
        </Field>

        <Field label="Deskripsi Hero">
          <TextArea
            rows={3}
            value={data.hero.subtitle}
            onChange={(e) => updateHero('subtitle', e.target.value)}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Teks Tombol Utama">
            <TextInput
              value={data.hero.primaryButtonText}
              onChange={(e) => updateHero('primaryButtonText', e.target.value)}
            />
          </Field>
          <Field label="Teks Tombol WhatsApp">
            <TextInput
              value={data.hero.whatsappButtonText}
              onChange={(e) => updateHero('whatsappButtonText', e.target.value)}
            />
          </Field>
        </div>

        <div className="border-t border-[#EEF8EF] pt-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold tracking-wider text-[#37853F] uppercase">
              Foto Slide Hero ({data.hero.slides.length})
            </p>
            <button
              type="button"
              onClick={addSlide}
              className="inline-flex items-center gap-1 rounded-lg bg-[#EEF8EF] px-3 py-1.5 text-xs font-semibold text-[#37853F] hover:bg-[#37853F] hover:text-white cursor-pointer"
            >
              <Plus size={14} /> Tambah Slide
            </button>
          </div>

          <div className="mt-3 space-y-3">
            {data.hero.slides.map((slide, idx) => (
              <div
                key={slide.id || idx}
                className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#B39644]">
                    Slide #{idx + 1}
                  </span>
                  {data.hero.slides.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSlide(idx)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      <Trash2 size={13} /> Hapus
                    </button>
                  )}
                </div>
                <div className="space-y-3">
                  <Field label="Label Slide">
                    <TextInput
                      value={slide.label}
                      onChange={(e) =>
                        updateSlide(idx, 'label', e.target.value)
                      }
                    />
                  </Field>
                  <ImageUploadField
                    label={slide.label}
                    folder="hero"
                    value={slide.image}
                    onChange={(url) => updateSlide(idx, 'image', url)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>

      {/* 2. 3 PILAR PROGRAM */}
      <SectionCard
        title="2. Section Program Unggulan (Beranda)"
        subtitle="Ringkasan 3 pilar pendidikan di halaman utama"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Label Atas">
            <TextInput
              value={data.features.eyebrow}
              onChange={(e) => updateFeatures('eyebrow', e.target.value)}
            />
          </Field>
          <Field label="Judul Section">
            <TextInput
              value={data.features.title}
              onChange={(e) => updateFeatures('title', e.target.value)}
            />
          </Field>
        </div>

        <Field label="Deskripsi Section">
          <TextArea
            rows={2}
            value={data.features.description}
            onChange={(e) => updateFeatures('description', e.target.value)}
          />
        </Field>

        <div className="grid gap-4 lg:grid-cols-3">
          {data.features.items.map((item, idx) => (
            <div
              key={item.id || idx}
              className="space-y-3 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
            >
              <Field label={`Tag Kartu ${idx + 1}`}>
                <TextInput
                  value={item.tag}
                  onChange={(e) =>
                    updateFeatureItem(idx, 'tag', e.target.value)
                  }
                />
              </Field>
              <Field label="Judul Program">
                <TextInput
                  value={item.title}
                  onChange={(e) =>
                    updateFeatureItem(idx, 'title', e.target.value)
                  }
                />
              </Field>
              <Field label="Deskripsi Singkat">
                <TextArea
                  rows={3}
                  value={item.description}
                  onChange={(e) =>
                    updateFeatureItem(idx, 'description', e.target.value)
                  }
                />
              </Field>
              <Field
                label="Poin Keunggulan"
                hint="Pisahkan tiap poin dengan baris baru (Enter)"
              >
                <TextArea
                  rows={3}
                  value={(item.highlights || []).join('\n')}
                  onChange={(e) =>
                    updateFeatureItem(
                      idx,
                      'highlights',
                      e.target.value.split('\n').filter((line) => line.trim())
                    )
                  }
                />
              </Field>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 3. SHOWCASE PENDIDIKAN TERPADU */}
      <SectionCard
        title="3. Banner Pendidikan Terpadu"
        subtitle="Banner parallax tengah beserta kartu ringkasan angka"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Badge">
            <TextInput
              value={data.showcase.badge}
              onChange={(e) => updateShowcase('badge', e.target.value)}
            />
          </Field>
          <Field label="Judul Awal">
            <TextInput
              value={data.showcase.titlePrefix}
              onChange={(e) => updateShowcase('titlePrefix', e.target.value)}
            />
          </Field>
          <Field label="Kata Highlight Emas">
            <TextInput
              value={data.showcase.titleHighlight}
              onChange={(e) => updateShowcase('titleHighlight', e.target.value)}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Lanjutan Judul">
            <TextInput
              value={data.showcase.titleSuffix}
              onChange={(e) => updateShowcase('titleSuffix', e.target.value)}
            />
          </Field>
          <Field label="Judul Kartu Statistik">
            <TextInput
              value={data.showcase.statsTitle}
              onChange={(e) => updateShowcase('statsTitle', e.target.value)}
            />
          </Field>
        </div>

        <Field label="Deskripsi Banner">
          <TextArea
            rows={3}
            value={data.showcase.description}
            onChange={(e) => updateShowcase('description', e.target.value)}
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-3">
          {data.showcase.stats.map((stat, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-3.5"
            >
              <Field label={`Nilai #${idx + 1}`}>
                <TextInput
                  value={stat.value}
                  onChange={(e) => updateStat(idx, 'value', e.target.value)}
                />
              </Field>
              <Field label="Keterangan">
                <TextInput
                  value={stat.label}
                  onChange={(e) => updateStat(idx, 'label', e.target.value)}
                />
              </Field>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 4. ALUR BELAJAR */}
      <SectionCard
        title="4. Alur Pendaftaran & Belajar"
        subtitle="Daftar tahapan bergabung di Sahabat Qur'an"
        action={
          <button
            type="button"
            onClick={addStep}
            className="inline-flex items-center gap-1 rounded-lg bg-[#EEF8EF] px-3 py-1.5 text-xs font-semibold text-[#37853F] hover:bg-[#37853F] hover:text-white cursor-pointer"
          >
            <Plus size={14} /> Tambah Tahap
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Label Atas">
            <TextInput
              value={data.journey.eyebrow}
              onChange={(e) => updateJourney('eyebrow', e.target.value)}
            />
          </Field>
          <Field label="Judul Alur">
            <TextInput
              value={data.journey.title}
              onChange={(e) => updateJourney('title', e.target.value)}
            />
          </Field>
        </div>

        <Field label="Deskripsi Alur">
          <TextArea
            rows={2}
            value={data.journey.description}
            onChange={(e) => updateJourney('description', e.target.value)}
          />
        </Field>

        <div className="space-y-3">
          {data.journey.steps.map((step, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-[#B39644]">
                  Tahap {step.step}
                </span>
                {data.journey.steps.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeStep(idx)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                  >
                    <Trash2 size={13} /> Hapus
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Judul Tahap">
                  <TextInput
                    value={step.title}
                    onChange={(e) => updateStep(idx, 'title', e.target.value)}
                  />
                </Field>
                <Field label="Deskripsi Tahap">
                  <TextArea
                    rows={2}
                    value={step.description}
                    onChange={(e) =>
                      updateStep(idx, 'description', e.target.value)
                    }
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 5. CTA PENDAFTARAN */}
      <SectionCard
        title="5. Section CTA Bawah (Ajakan Chat Admin)"
        subtitle="Muncul di bagian bawah Beranda, Program, dan Gallery"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Badge">
            <TextInput
              value={data.cta.badge}
              onChange={(e) => updateCta('badge', e.target.value)}
            />
          </Field>
          <Field label="Teks Highlight Emas">
            <TextInput
              value={data.cta.titleHighlight}
              onChange={(e) => updateCta('titleHighlight', e.target.value)}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Judul Awal">
            <TextInput
              value={data.cta.titlePrefix}
              onChange={(e) => updateCta('titlePrefix', e.target.value)}
            />
          </Field>
          <Field label="Judul Akhir">
            <TextInput
              value={data.cta.titleSuffix}
              onChange={(e) => updateCta('titleSuffix', e.target.value)}
            />
          </Field>
        </div>

        <Field label="Deskripsi CTA">
          <TextArea
            rows={2}
            value={data.cta.description}
            onChange={(e) => updateCta('description', e.target.value)}
          />
        </Field>
      </SectionCard>
    </div>
  );
}
