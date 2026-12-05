import { Plus, Trash2, Youtube } from 'lucide-react';
import {
  Field,
  ImageUploadField,
  SectionCard,
  TextArea,
  TextInput,
} from '@/components/admin/AdminField';
import { extractYouTubeId } from '@/data/galleryData';

export default function GalleryEditor({ data, onChange }) {
  const categories = (data.categories || []).filter((c) => c !== 'Semua');

  const updateHeader = (field, value) =>
    onChange({ ...data, header: { ...data.header, [field]: value } });

  const updatePhoto = (idx, field, value) => {
    const next = data.photos.map((p, i) =>
      i === idx ? { ...p, [field]: value } : p
    );
    onChange({ ...data, photos: next });
  };

  const addPhoto = () => {
    onChange({
      ...data,
      photos: [
        {
          id: `foto-${Date.now()}`,
          category: categories[0] || 'Tahsin',
          title: 'Foto Kegiatan Baru',
          description: '',
          image: '',
        },
        ...data.photos,
      ],
    });
  };

  const removePhoto = (idx) => {
    onChange({
      ...data,
      photos: data.photos.filter((_, i) => i !== idx),
    });
  };

  const updateYoutubeSection = (field, value) =>
    onChange({
      ...data,
      youtubeSection: { ...data.youtubeSection, [field]: value },
    });

  const updateVideo = (idx, field, value) => {
    const next = data.videos.map((v, i) =>
      i === idx ? { ...v, [field]: value } : v
    );
    onChange({ ...data, videos: next });
  };

  const addVideo = () => {
    onChange({
      ...data,
      videos: [
        ...data.videos,
        {
          id: `vid-${Date.now()}`,
          category: categories[0] || 'Tahsin',
          title: 'Video Dokumentasi Baru',
          description: '',
          duration: '04:00',
          youtubeUrl: '',
          thumbnail: data.photos?.[0]?.image || '',
        },
      ],
    });
  };

  const removeVideo = (idx) => {
    onChange({
      ...data,
      videos: data.videos.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Header Halaman Gallery"
        subtitle="Judul & pengantar halaman /gallery"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Badge">
            <TextInput
              value={data.header.badge}
              onChange={(e) => updateHeader('badge', e.target.value)}
            />
          </Field>
          <Field label="Judul Halaman">
            <TextInput
              value={data.header.title}
              onChange={(e) => updateHeader('title', e.target.value)}
            />
          </Field>
        </div>
        <Field label="Deskripsi">
          <TextArea
            rows={2}
            value={data.header.subtitle}
            onChange={(e) => updateHeader('subtitle', e.target.value)}
          />
        </Field>
      </SectionCard>

      {/* FOTO GALLERY */}
      <SectionCard
        title={`Daftar Foto Gallery (${data.photos.length})`}
        subtitle="Tambah, ganti, atau hapus foto kegiatan Sahabat Qur'an"
        action={
          <button
            type="button"
            onClick={addPhoto}
            className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#37853F] to-[#4FC359] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105 cursor-pointer"
          >
            <Plus size={14} /> Tambah Foto
          </button>
        }
      >
        <div className="space-y-4">
          {data.photos.map((photo, idx) => (
            <div
              key={photo.id || idx}
              className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold text-[#B39644]">
                  Foto #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removePhoto(idx)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                >
                  <Trash2 size={13} /> Hapus
                </button>
              </div>

              <div className="space-y-3">
                <ImageUploadField
                  label={photo.title}
                  folder="gallery"
                  value={photo.image}
                  onChange={(url) => updatePhoto(idx, 'image', url)}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Judul Foto">
                    <TextInput
                      value={photo.title}
                      onChange={(e) =>
                        updatePhoto(idx, 'title', e.target.value)
                      }
                    />
                  </Field>
                  <Field label="Kategori">
                    <select
                      value={photo.category}
                      onChange={(e) =>
                        updatePhoto(idx, 'category', e.target.value)
                      }
                      className="w-full rounded-xl border border-[#D5EBD7] bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#37853F] focus:outline-none"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
                <Field label="Keterangan Singkat">
                  <TextArea
                    rows={2}
                    value={photo.description}
                    onChange={(e) =>
                      updatePhoto(idx, 'description', e.target.value)
                    }
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* VIDEO YOUTUBE */}
      <SectionCard
        title={`Section Video YouTube (${data.videos.length})`}
        subtitle="Tempel link video YouTube agar bisa langsung diputar di halaman Gallery"
        action={
          <button
            type="button"
            onClick={addVideo}
            className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#37853F] to-[#4FC359] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105 cursor-pointer"
          >
            <Plus size={14} /> Tambah Video
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Judul Section YouTube">
            <TextInput
              value={data.youtubeSection.title}
              onChange={(e) => updateYoutubeSection('title', e.target.value)}
            />
          </Field>
          <Field label="Teks Tombol Channel">
            <TextInput
              value={data.youtubeSection.buttonText}
              onChange={(e) =>
                updateYoutubeSection('buttonText', e.target.value)
              }
            />
          </Field>
        </div>

        <Field label="Deskripsi Section YouTube">
          <TextArea
            rows={2}
            value={data.youtubeSection.description}
            onChange={(e) =>
              updateYoutubeSection('description', e.target.value)
            }
          />
        </Field>

        <div className="space-y-4 pt-2">
          {data.videos.map((video, idx) => {
            const ytId = extractYouTubeId(video.youtubeUrl);
            const previewUrl = ytId
              ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
              : video.thumbnail;

            return (
              <div
                key={video.id || idx}
                className="rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B39644]">
                    <Youtube size={14} className="text-[#37853F]" />
                    Video #{idx + 1}
                    {ytId && (
                      <span className="rounded bg-[#EEF8EF] px-2 py-0.5 text-[10px] text-[#37853F]">
                        ID: {ytId}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeVideo(idx)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                  >
                    <Trash2 size={13} /> Hapus
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    {previewUrl && (
                      <img
                        src={previewUrl}
                        alt={video.title}
                        className="aspect-video w-full rounded-xl border border-[#D5EBD7] object-cover"
                      />
                    )}
                  </div>
                  <div className="space-y-3 sm:col-span-8">
                    <Field
                      label="Link Video YouTube"
                      hint="Contoh: https://youtu.be/xxxx atau https://www.youtube.com/watch?v=xxxx"
                    >
                      <TextInput
                        value={video.youtubeUrl || ''}
                        onChange={(e) =>
                          updateVideo(idx, 'youtubeUrl', e.target.value)
                        }
                        placeholder="https://www.youtube.com/watch?v=..."
                      />
                    </Field>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <Field label="Judul Video">
                          <TextInput
                            value={video.title}
                            onChange={(e) =>
                              updateVideo(idx, 'title', e.target.value)
                            }
                          />
                        </Field>
                      </div>
                      <Field label="Durasi">
                        <TextInput
                          value={video.duration || ''}
                          onChange={(e) =>
                            updateVideo(idx, 'duration', e.target.value)
                          }
                          placeholder="04:20"
                        />
                      </Field>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Kategori">
                        <select
                          value={video.category}
                          onChange={(e) =>
                            updateVideo(idx, 'category', e.target.value)
                          }
                          className="w-full rounded-xl border border-[#D5EBD7] bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#37853F] focus:outline-none"
                        >
                          {categories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Keterangan Singkat">
                        <TextInput
                          value={video.description}
                          onChange={(e) =>
                            updateVideo(idx, 'description', e.target.value)
                          }
                        />
                      </Field>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}
