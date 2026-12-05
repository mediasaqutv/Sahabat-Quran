import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  Field,
  ImageUploadField,
  SectionCard,
  SubTabBar,
  TextArea,
  TextInput,
} from '@/components/admin/AdminField';

export default function HomeEditor({ data, onChange }) {
  const [subTab, setSubTab] = useState('hero');
  const [draggedSlideIdx, setDraggedSlideIdx] = useState(null);
  const [dragOverSlideIdx, setDragOverSlideIdx] = useState(null);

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

  const swapSlides = (fromIdx, toIdx) => {
    if (
      fromIdx === null ||
      toIdx === null ||
      fromIdx === toIdx ||
      fromIdx < 0 ||
      toIdx < 0 ||
      fromIdx >= data.hero.slides.length ||
      toIdx >= data.hero.slides.length
    ) {
      return;
    }
    const nextSlides = [...data.hero.slides];
    const temp = nextSlides[fromIdx];
    nextSlides[fromIdx] = nextSlides[toIdx];
    nextSlides[toIdx] = temp;
    updateHero('slides', nextSlides);
  };

  const updateFeatures = (field, value) =>
    onChange({ ...data, features: { ...data.features, [field]: value } });

  const updateFeatureItem = (idx, field, value) => {
    const next = data.features.items.map((item, i) =>
      i === idx ? { ...item, [field]: value } : item
    );
    updateFeatures('items', next);
  };

  const addFeatureItem = () => {
    const nextNum = String(data.features.items.length + 1).padStart(2, '0');
    updateFeatures('items', [
      ...data.features.items,
      {
        id: `program-${Date.now()}`,
        tag: `${nextNum} / Program Baru`,
        title: 'Program Baru',
        description: '',
        highlights: ['Keunggulan utama program'],
        href: '/program',
        parallaxSpeed: 0.05,
      },
    ]);
  };

  const removeFeatureItem = (idx) => {
    updateFeatures(
      'items',
      data.features.items.filter((_, i) => i !== idx)
    );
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

  const galleryPreview = data.galleryPreview || {
    eyebrow: 'Galeri Kegiatan',
    title: "Suasana Belajar & Kebersamaan di Sahabat Qur'an",
    description:
      'Intip potret kegiatan Tahsin, Pesantren Tahfizh, dan PKBM bersama para santri serta pengajar di lingkungan yang hangat dan beradab.',
    buttonText: 'Lihat Semua Galeri',
    bottomPrompt:
      'Ingin melihat dokumentasi lengkap per kategori dan video kegiatan?',
    bottomButtonText: 'Jelajahi Halaman Galeri',
  };

  const updateGalleryPreview = (field, value) =>
    onChange({
      ...data,
      galleryPreview: { ...galleryPreview, [field]: value },
    });

  const updateCta = (field, value) =>
    onChange({ ...data, cta: { ...data.cta, [field]: value } });

  const subTabs = [
    { key: 'hero', label: 'Teks Hero' },
    { key: 'slides', label: 'Slide Foto', count: data.hero.slides.length },
    {
      key: 'features',
      label: 'Program Unggulan',
      count: data.features.items.length,
    },
    { key: 'showcase', label: 'Banner Terpadu' },
    { key: 'journey', label: 'Alur Belajar', count: data.journey.steps.length },
    { key: 'galleryPreview', label: 'Galeri Kegiatan' },
    { key: 'cta', label: 'CTA Bawah' },
  ];

  return (
    <div>
      <SubTabBar tabs={subTabs} activeKey={subTab} onChange={setSubTab} />

      {/* 1. TEKS HERO */}
      {subTab === 'hero' && (
        <SectionCard
          title="Teks Hero Section"
          subtitle="Judul utama, highlight emas, deskripsi, dan tombol CTA di bagian atas Beranda"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Badge Atas"
              autoGen={{
                fieldType: 'badge',
                currentValue: data.hero.badge,
                context: "Hero Beranda Sahabat Qur'an",
                onResult: (val) => updateHero('badge', val),
              }}
            >
              <TextInput
                value={data.hero.badge}
                onChange={(e) => updateHero('badge', e.target.value)}
              />
            </Field>
            <Field
              label="Teks Highlight Emas"
              autoGen={{
                fieldType: 'highlight',
                currentValue: data.hero.titleHighlight,
                context: data.hero.titlePrefix,
                onResult: (val) => updateHero('titleHighlight', val),
              }}
            >
              <TextInput
                value={data.hero.titleHighlight}
                onChange={(e) => updateHero('titleHighlight', e.target.value)}
              />
            </Field>
            <Field
              label="Judul Utama (Sebelum Highlight)"
              autoGen={{
                fieldType: 'headline',
                currentValue: data.hero.titlePrefix,
                context: "Hero Beranda Sahabat Qur'an",
                onResult: (val) => updateHero('titlePrefix', val),
              }}
            >
              <TextInput
                value={data.hero.titlePrefix}
                onChange={(e) => updateHero('titlePrefix', e.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Tombol Utama"
                autoGen={{
                  fieldType: 'button',
                  currentValue: data.hero.primaryButtonText,
                  context: 'Tombol menuju daftar program',
                  onResult: (val) => updateHero('primaryButtonText', val),
                }}
              >
                <TextInput
                  value={data.hero.primaryButtonText}
                  onChange={(e) =>
                    updateHero('primaryButtonText', e.target.value)
                  }
                />
              </Field>
              <Field
                label="Tombol WhatsApp"
                autoGen={{
                  fieldType: 'button',
                  currentValue: data.hero.whatsappButtonText,
                  context: 'Tombol hubungi admin WhatsApp',
                  onResult: (val) => updateHero('whatsappButtonText', val),
                }}
              >
                <TextInput
                  value={data.hero.whatsappButtonText}
                  onChange={(e) =>
                    updateHero('whatsappButtonText', e.target.value)
                  }
                />
              </Field>
            </div>
          </div>

          <Field
            label="Deskripsi Hero"
            autoGen={{
              fieldType: 'description',
              currentValue: data.hero.subtitle,
              context: `${data.hero.titlePrefix} ${data.hero.titleHighlight}`,
              onResult: (val) => updateHero('subtitle', val),
            }}
          >
            <TextArea
              rows={3}
              value={data.hero.subtitle}
              onChange={(e) => updateHero('subtitle', e.target.value)}
            />
          </Field>
        </SectionCard>
      )}

      {/* 2. SLIDE FOTO HERO */}
      {subTab === 'slides' && (
        <SectionCard
          title={`Foto Slide Hero (${data.hero.slides.length})`}
          subtitle="Seret bagian judul slide atau klik panah kiri/kanan untuk menukar urutan tampil"
          action={
            <button
              type="button"
              onClick={addSlide}
              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#37853F] to-[#4FC359] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105 cursor-pointer"
            >
              <Plus size={14} /> Tambah Slide
            </button>
          }
        >
          <div className="grid gap-4 md:grid-cols-2">
            {data.hero.slides.map((slide, idx) => {
              const isDraggingThis = draggedSlideIdx === idx;
              const isDropTarget =
                draggedSlideIdx !== null &&
                draggedSlideIdx !== idx &&
                dragOverSlideIdx === idx;

              return (
                <div
                  key={slide.id || idx}
                  onDragOver={(event) => {
                    if (draggedSlideIdx === null) return;
                    event.preventDefault();
                    event.dataTransfer.dropEffect = 'move';
                    if (dragOverSlideIdx !== idx) {
                      setDragOverSlideIdx(idx);
                    }
                  }}
                  onDragLeave={(event) => {
                    if (draggedSlideIdx === null) return;
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                      setDragOverSlideIdx((prev) => (prev === idx ? null : prev));
                    }
                  }}
                  onDrop={(event) => {
                    if (draggedSlideIdx === null) return;
                    event.preventDefault();
                    swapSlides(draggedSlideIdx, idx);
                    setDraggedSlideIdx(null);
                    setDragOverSlideIdx(null);
                  }}
                  className={`rounded-xl border p-4 transition-all ${
                    isDropTarget
                      ? 'border-[#37853F] bg-[#EEF8EF] ring-2 ring-[#4FC359]/40'
                      : 'border-[#D5EBD7] bg-[#F9FDF9]'
                  } ${isDraggingThis ? 'opacity-50' : ''}`}
                >
                  <div
                    draggable={data.hero.slides.length > 1}
                    onDragStart={(event) => {
                      setDraggedSlideIdx(idx);
                      event.dataTransfer.effectAllowed = 'move';
                      event.dataTransfer.setData(
                        'text/x-saqu-slide-idx',
                        String(idx)
                      );
                    }}
                    onDragEnd={() => {
                      setDraggedSlideIdx(null);
                      setDragOverSlideIdx(null);
                    }}
                    title={
                      data.hero.slides.length > 1
                        ? 'Seret untuk menukar posisi dengan slide lain'
                        : undefined
                    }
                    className={`mb-3 flex items-center justify-between gap-2 rounded-lg border border-transparent px-1 py-0.5 ${
                      data.hero.slides.length > 1
                        ? 'cursor-grab hover:border-[#D5EBD7] hover:bg-white active:cursor-grabbing'
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {data.hero.slides.length > 1 && (
                        <GripVertical
                          size={15}
                          className="shrink-0 text-slate-400"
                        />
                      )}
                      <span className="text-xs font-bold text-[#B39644]">
                        Slide #{idx + 1}
                      </span>
                      {isDropTarget && (
                        <span className="rounded-full bg-[#37853F] px-2 py-0.5 text-[10px] font-semibold text-white">
                          Lepas untuk tukar
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {data.hero.slides.length > 1 && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => swapSlides(idx, idx - 1)}
                            title="Tukar dengan slide sebelumnya"
                            aria-label={`Geser Slide #${idx + 1} ke kiri`}
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-[#D5EBD7] bg-white text-[#37853F] transition-colors hover:border-[#37853F] hover:bg-[#EEF8EF] cursor-pointer disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <ArrowLeft size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === data.hero.slides.length - 1}
                            onClick={() => swapSlides(idx, idx + 1)}
                            title="Tukar dengan slide berikutnya"
                            aria-label={`Geser Slide #${idx + 1} ke kanan`}
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-[#D5EBD7] bg-white text-[#37853F] transition-colors hover:border-[#37853F] hover:bg-[#EEF8EF] cursor-pointer disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <ArrowRight size={12} />
                          </button>
                        </div>
                      )}

                      {data.hero.slides.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSlide(idx)}
                          className="ml-1 inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                        >
                          <Trash2 size={13} /> Hapus
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Field
                      label="Label Slide"
                      autoGen={{
                        fieldType: 'badge',
                        currentValue: slide.label,
                        context: `Slide Foto #${idx + 1} Hero Sahabat Qur'an`,
                        onResult: (val) => updateSlide(idx, 'label', val),
                      }}
                    >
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
              );
            })}
          </div>
        </SectionCard>
      )}

      {/* 3. PROGRAM UNGGULAN */}
      {subTab === 'features' && (
        <SectionCard
          title={`Program Unggulan (${data.features.items.length})`}
          subtitle="Ringkasan pilar pendidikan di Beranda"
          action={
            <button
              type="button"
              onClick={addFeatureItem}
              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#37853F] to-[#4FC359] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105 cursor-pointer"
            >
              <Plus size={14} /> Tambah Kategori Program
            </button>
          }
        >
          <div className="grid gap-4 md:grid-cols-3">
            <Field
              label="Label Atas"
              autoGen={{
                fieldType: 'badge',
                currentValue: data.features.eyebrow,
                context: 'Program Pendidikan',
                onResult: (val) => updateFeatures('eyebrow', val),
              }}
            >
              <TextInput
                value={data.features.eyebrow}
                onChange={(e) => updateFeatures('eyebrow', e.target.value)}
              />
            </Field>
            <Field
              label="Judul Section"
              autoGen={{
                fieldType: 'headline',
                currentValue: data.features.title,
                context: 'Tiga Pilar Pendidikan',
                onResult: (val) => updateFeatures('title', val),
              }}
            >
              <TextInput
                value={data.features.title}
                onChange={(e) => updateFeatures('title', e.target.value)}
              />
            </Field>
            <Field
              label="Deskripsi Singkat"
              autoGen={{
                fieldType: 'short_description',
                currentValue: data.features.description,
                context: data.features.title,
                onResult: (val) => updateFeatures('description', val),
              }}
            >
              <TextInput
                value={data.features.description}
                onChange={(e) => updateFeatures('description', e.target.value)}
              />
            </Field>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {data.features.items.map((item, idx) => (
              <div
                key={item.id || idx}
                className="space-y-2.5 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#B39644]">
                    Program #{idx + 1}
                  </span>
                  {data.features.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeFeatureItem(idx)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      <Trash2 size={13} /> Hapus
                    </button>
                  )}
                </div>
                <Field label="Tag">
                  <TextInput
                    value={item.tag}
                    onChange={(e) =>
                      updateFeatureItem(idx, 'tag', e.target.value)
                    }
                  />
                </Field>
                <Field
                  label="Judul Program"
                  autoGen={{
                    fieldType: 'title',
                    currentValue: item.title,
                    context: item.tag,
                    onResult: (val) => updateFeatureItem(idx, 'title', val),
                  }}
                >
                  <TextInput
                    value={item.title}
                    onChange={(e) =>
                      updateFeatureItem(idx, 'title', e.target.value)
                    }
                  />
                </Field>
                <Field
                  label="Deskripsi"
                  autoGen={{
                    fieldType: 'description',
                    currentValue: item.description,
                    context: item.title,
                    onResult: (val) =>
                      updateFeatureItem(idx, 'description', val),
                  }}
                >
                  <TextArea
                    rows={2}
                    value={item.description}
                    onChange={(e) =>
                      updateFeatureItem(idx, 'description', e.target.value)
                    }
                  />
                </Field>
                <Field
                  label="Poin Keunggulan"
                  autoGen={{
                    fieldType: 'bullets',
                    currentValue: (item.highlights || []).join('\n'),
                    context: item.title,
                    onResult: (val) =>
                      updateFeatureItem(
                        idx,
                        'highlights',
                        val.split('\n').filter((line) => line.trim())
                      ),
                  }}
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
      )}

      {/* 4. BANNER PENDIDIKAN TERPADU */}
      {subTab === 'showcase' && (
        <SectionCard
          title="Banner Pendidikan Terpadu"
          subtitle="Banner parallax tengah beserta 3 kartu angka ringkasan"
        >
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Badge"
                  autoGen={{
                    fieldType: 'badge',
                    currentValue: data.showcase.badge,
                    context: 'Pendidikan Terpadu',
                    onResult: (val) => updateShowcase('badge', val),
                  }}
                >
                  <TextInput
                    value={data.showcase.badge}
                    onChange={(e) => updateShowcase('badge', e.target.value)}
                  />
                </Field>
                <Field
                  label="Kata Highlight Emas"
                  autoGen={{
                    fieldType: 'highlight',
                    currentValue: data.showcase.titleHighlight,
                    context: data.showcase.titlePrefix,
                    onResult: (val) => updateShowcase('titleHighlight', val),
                  }}
                >
                  <TextInput
                    value={data.showcase.titleHighlight}
                    onChange={(e) =>
                      updateShowcase('titleHighlight', e.target.value)
                    }
                  />
                </Field>
                <Field
                  label="Judul Awal"
                  autoGen={{
                    fieldType: 'headline',
                    currentValue: data.showcase.titlePrefix,
                    context: 'Banner Pendidikan Terpadu',
                    onResult: (val) => updateShowcase('titlePrefix', val),
                  }}
                >
                  <TextInput
                    value={data.showcase.titlePrefix}
                    onChange={(e) =>
                      updateShowcase('titlePrefix', e.target.value)
                    }
                  />
                </Field>
                <Field
                  label="Lanjutan Judul"
                  autoGen={{
                    fieldType: 'badge',
                    currentValue: data.showcase.titleSuffix,
                    context: data.showcase.titlePrefix,
                    onResult: (val) => updateShowcase('titleSuffix', val),
                  }}
                >
                  <TextInput
                    value={data.showcase.titleSuffix}
                    onChange={(e) =>
                      updateShowcase('titleSuffix', e.target.value)
                    }
                  />
                </Field>
              </div>

              <Field
                label="Deskripsi Banner"
                autoGen={{
                  fieldType: 'description',
                  currentValue: data.showcase.description,
                  context: `${data.showcase.titlePrefix} ${data.showcase.titleHighlight} ${data.showcase.titleSuffix}`,
                  onResult: (val) => updateShowcase('description', val),
                }}
              >
                <TextArea
                  rows={3}
                  value={data.showcase.description}
                  onChange={(e) =>
                    updateShowcase('description', e.target.value)
                  }
                />
              </Field>
            </div>

            <div className="space-y-3 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4 lg:col-span-5">
              <Field
                label="Judul Kartu Statistik"
                autoGen={{
                  fieldType: 'badge',
                  currentValue: data.showcase.statsTitle,
                  context: 'Ringkasan Program',
                  onResult: (val) => updateShowcase('statsTitle', val),
                }}
              >
                <TextInput
                  value={data.showcase.statsTitle}
                  onChange={(e) => updateShowcase('statsTitle', e.target.value)}
                />
              </Field>
              {data.showcase.stats.map((stat, idx) => (
                <div key={idx} className="grid grid-cols-2 gap-2.5 pt-1">
                  <Field label={`Nilai #${idx + 1}`}>
                    <TextInput
                      value={stat.value}
                      onChange={(e) => updateStat(idx, 'value', e.target.value)}
                    />
                  </Field>
                  <Field
                    label="Keterangan"
                    autoGen={{
                      fieldType: 'badge',
                      currentValue: stat.label,
                      context: stat.value,
                      onResult: (val) => updateStat(idx, 'label', val),
                    }}
                  >
                    <TextInput
                      value={stat.label}
                      onChange={(e) => updateStat(idx, 'label', e.target.value)}
                    />
                  </Field>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
      )}

      {/* 5. ALUR BELAJAR */}
      {subTab === 'journey' && (
        <SectionCard
          title={`Alur Pendaftaran & Belajar (${data.journey.steps.length})`}
          subtitle="Tahapan bergabung bersama Sahabat Qur'an"
          action={
            <button
              type="button"
              onClick={addStep}
              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#37853F] to-[#4FC359] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105 cursor-pointer"
            >
              <Plus size={14} /> Tambah Tahap
            </button>
          }
        >
          <div className="grid gap-4 md:grid-cols-3">
            <Field
              label="Label Atas"
              autoGen={{
                fieldType: 'badge',
                currentValue: data.journey.eyebrow,
                context: 'Alur Pendaftaran',
                onResult: (val) => updateJourney('eyebrow', val),
              }}
            >
              <TextInput
                value={data.journey.eyebrow}
                onChange={(e) => updateJourney('eyebrow', e.target.value)}
              />
            </Field>
            <Field
              label="Judul Alur"
              autoGen={{
                fieldType: 'headline',
                currentValue: data.journey.title,
                context: 'Langkah pendaftaran santri',
                onResult: (val) => updateJourney('title', val),
              }}
            >
              <TextInput
                value={data.journey.title}
                onChange={(e) => updateJourney('title', e.target.value)}
              />
            </Field>
            <Field
              label="Deskripsi Singkat"
              autoGen={{
                fieldType: 'short_description',
                currentValue: data.journey.description,
                context: data.journey.title,
                onResult: (val) => updateJourney('description', val),
              }}
            >
              <TextInput
                value={data.journey.description}
                onChange={(e) => updateJourney('description', e.target.value)}
              />
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {data.journey.steps.map((step, idx) => (
              <div
                key={idx}
                className="space-y-2.5 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
              >
                <div className="flex items-center justify-between">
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
                <Field
                  label="Judul Tahap"
                  autoGen={{
                    fieldType: 'title',
                    currentValue: step.title,
                    context: `Tahap ${step.step} alur belajar`,
                    onResult: (val) => updateStep(idx, 'title', val),
                  }}
                >
                  <TextInput
                    value={step.title}
                    onChange={(e) => updateStep(idx, 'title', e.target.value)}
                  />
                </Field>
                <Field
                  label="Deskripsi"
                  autoGen={{
                    fieldType: 'short_description',
                    currentValue: step.description,
                    context: step.title,
                    onResult: (val) => updateStep(idx, 'description', val),
                  }}
                >
                  <TextArea
                    rows={3}
                    value={step.description}
                    onChange={(e) =>
                      updateStep(idx, 'description', e.target.value)
                    }
                  />
                </Field>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* 6. TEKS GALERI KEGIATAN BERANDA */}
      {subTab === 'galleryPreview' && (
        <SectionCard
          title="Teks Section Galeri Kegiatan (Beranda)"
          subtitle="Atur teks bagian cuplikan galeri di bawah Alur Pendaftaran (foto diambil otomatis dari menu Gallery & YouTube)"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Label Atas"
              autoGen={{
                fieldType: 'badge',
                currentValue: galleryPreview.eyebrow,
                context: "Section Galeri Kegiatan Beranda Sahabat Qur'an",
                onResult: (val) => updateGalleryPreview('eyebrow', val),
              }}
            >
              <TextInput
                value={galleryPreview.eyebrow}
                onChange={(e) =>
                  updateGalleryPreview('eyebrow', e.target.value)
                }
              />
            </Field>
            <Field
              label="Teks Tombol Atas"
              autoGen={{
                fieldType: 'button',
                currentValue: galleryPreview.buttonText,
                context: 'Tombol menuju halaman Galeri',
                onResult: (val) => updateGalleryPreview('buttonText', val),
              }}
            >
              <TextInput
                value={galleryPreview.buttonText}
                onChange={(e) =>
                  updateGalleryPreview('buttonText', e.target.value)
                }
              />
            </Field>
          </div>

          <Field
            label="Judul Bagian"
            autoGen={{
              fieldType: 'headline',
              currentValue: galleryPreview.title,
              context: "Cuplikan foto kegiatan belajar Sahabat Qur'an",
              onResult: (val) => updateGalleryPreview('title', val),
            }}
          >
            <TextInput
              value={galleryPreview.title}
              onChange={(e) => updateGalleryPreview('title', e.target.value)}
            />
          </Field>

          <Field
            label="Deskripsi Singkat"
            autoGen={{
              fieldType: 'short_description',
              currentValue: galleryPreview.description,
              context: galleryPreview.title,
              onResult: (val) => updateGalleryPreview('description', val),
            }}
          >
            <TextArea
              rows={3}
              value={galleryPreview.description}
              onChange={(e) =>
                updateGalleryPreview('description', e.target.value)
              }
            />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Teks Ajakan Bawah"
              autoGen={{
                fieldType: 'short_description',
                currentValue: galleryPreview.bottomPrompt,
                context: 'Ajakan membuka halaman Galeri lengkap foto & video',
                onResult: (val) => updateGalleryPreview('bottomPrompt', val),
              }}
            >
              <TextInput
                value={galleryPreview.bottomPrompt}
                onChange={(e) =>
                  updateGalleryPreview('bottomPrompt', e.target.value)
                }
              />
            </Field>
            <Field
              label="Teks Tombol Bawah"
              autoGen={{
                fieldType: 'button',
                currentValue: galleryPreview.bottomButtonText,
                context: 'Tombol jelajahi halaman Galeri',
                onResult: (val) =>
                  updateGalleryPreview('bottomButtonText', val),
              }}
            >
              <TextInput
                value={galleryPreview.bottomButtonText}
                onChange={(e) =>
                  updateGalleryPreview('bottomButtonText', e.target.value)
                }
              />
            </Field>
          </div>
        </SectionCard>
      )}

      {/* 7. CTA BAWAH */}
      {subTab === 'cta' && (
        <SectionCard
          title="Section CTA Bawah (Ajakan Chat Admin)"
          subtitle="Tampil di bagian bawah Beranda, Program, dan Gallery"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Badge"
              autoGen={{
                fieldType: 'badge',
                currentValue: data.cta.badge,
                context: 'Pendaftaran Santri',
                onResult: (val) => updateCta('badge', val),
              }}
            >
              <TextInput
                value={data.cta.badge}
                onChange={(e) => updateCta('badge', e.target.value)}
              />
            </Field>
            <Field
              label="Teks Highlight Emas"
              autoGen={{
                fieldType: 'highlight',
                currentValue: data.cta.titleHighlight,
                context: data.cta.titlePrefix,
                onResult: (val) => updateCta('titleHighlight', val),
              }}
            >
              <TextInput
                value={data.cta.titleHighlight}
                onChange={(e) => updateCta('titleHighlight', e.target.value)}
              />
            </Field>
            <Field
              label="Judul Awal"
              autoGen={{
                fieldType: 'headline',
                currentValue: data.cta.titlePrefix,
                context: 'Ajakan mendaftar di Sahabat Quran',
                onResult: (val) => updateCta('titlePrefix', val),
              }}
            >
              <TextInput
                value={data.cta.titlePrefix}
                onChange={(e) => updateCta('titlePrefix', e.target.value)}
              />
            </Field>
            <Field
              label="Judul Akhir"
              autoGen={{
                fieldType: 'highlight',
                currentValue: data.cta.titleSuffix,
                context: data.cta.titlePrefix,
                onResult: (val) => updateCta('titleSuffix', val),
              }}
            >
              <TextInput
                value={data.cta.titleSuffix}
                onChange={(e) => updateCta('titleSuffix', e.target.value)}
              />
            </Field>
          </div>
          <Field
            label="Deskripsi CTA"
            autoGen={{
              fieldType: 'description',
              currentValue: data.cta.description,
              context: `${data.cta.titlePrefix} ${data.cta.titleHighlight}`,
              onResult: (val) => updateCta('description', val),
            }}
          >
            <TextArea
              rows={2}
              value={data.cta.description}
              onChange={(e) => updateCta('description', e.target.value)}
            />
          </Field>
        </SectionCard>
      )}
    </div>
  );
}
