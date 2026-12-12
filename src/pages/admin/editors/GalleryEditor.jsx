import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Images,
  Loader2,
  Plus,
  Star,
  Tag,
  Trash2,
  X,
  Youtube,
} from 'lucide-react';
import {
  CategorySelect,
  Field,
  ImageUploadField,
  SectionCard,
  SubTabBar,
  TextArea,
  TextInput,
} from '@/components/admin/AdminField';
import { useSiteContent } from '@/context/ContentContext';
import { extractYouTubeId, fetchYouTubeMetaClient } from '@/data/galleryData';
import { getTodayDateValue } from '@/utils/galleryDate';
import {
  handleImageErrorWithDriveFallback,
  normalizeImageUrl,
} from '@/utils/imageUrl';

export default function GalleryEditor({ data, onChange }) {
  const { deleteImageIfUnused } = useSiteContent();
  const [subTab, setSubTab] = useState('photos');
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [loadingVideoIds, setLoadingVideoIds] = useState({});
  const [expandedAlbums, setExpandedAlbums] = useState({});
  const latestDataRef = useRef(data);
  const fetchedIdsRef = useRef({});

  useEffect(() => {
    latestDataRef.current = data;
  }, [data]);

  const allCategories = data.categories?.length ? data.categories : ['Semua'];
  const selectableCategories = allCategories.filter((c) => c !== 'Semua');

  const addCategory = (name) => {
    const cleaned = (name || '').trim();
    if (!cleaned) return;
    const exists = allCategories.some(
      (cat) => cat.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists) return;
    onChange({
      ...data,
      categories: [...allCategories, cleaned],
    });
  };

  const removeCategory = (catToRemove) => {
    if (catToRemove === 'Semua') return;
    onChange({
      ...data,
      categories: allCategories.filter((c) => c !== catToRemove),
    });
  };

  const handleAddCategoryTop = () => {
    const cleaned = newCategoryInput.trim();
    if (!cleaned) return;
    addCategory(cleaned);
    setNewCategoryInput('');
  };

  const updateHeader = (field, value) =>
    onChange({ ...data, header: { ...data.header, [field]: value } });

  const updatePhoto = (idx, field, value, extraCategory) => {
    const nextPhotos = data.photos.map((p, i) =>
      i === idx ? { ...p, [field]: value } : p
    );
    const nextCategories =
      extraCategory &&
      !allCategories.some(
        (c) => c.toLowerCase() === extraCategory.toLowerCase()
      )
        ? [...allCategories, extraCategory]
        : allCategories;

    onChange({ ...data, categories: nextCategories, photos: nextPhotos });
  };

  const addPhoto = () => {
    onChange({
      ...data,
      photos: [
        {
          id: `foto-${Date.now()}`,
          category: selectableCategories[0] || 'Tahsin',
          date: getTodayDateValue(),
          title: 'Foto Kegiatan Baru',
          description: '',
          image: '',
          images: [],
        },
        ...data.photos,
      ],
    });
  };

  const removePhoto = (idx) => {
    const target = data.photos[idx];
    if (target?.image) deleteImageIfUnused(target.image);
    if (Array.isArray(target?.images)) {
      target.images.forEach((url) => {
        if (url) deleteImageIfUnused(url);
      });
    }
    onChange({
      ...data,
      photos: data.photos.filter((_, i) => i !== idx),
    });
  };

  const toggleAlbumExpanded = (key) => {
    setExpandedAlbums((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const addExtraPhoto = (photoIdx, albumKey) => {
    const nextPhotos = data.photos.map((p, i) =>
      i === photoIdx ? { ...p, images: [...(p.images || []), ''] } : p
    );
    onChange({ ...data, photos: nextPhotos });
    setExpandedAlbums((prev) => ({ ...prev, [albumKey]: true }));
  };

  const updateExtraPhoto = (photoIdx, extraIdx, url) => {
    const nextPhotos = data.photos.map((p, i) => {
      if (i !== photoIdx) return p;
      const nextImages = [...(p.images || [])];
      nextImages[extraIdx] = url;
      return { ...p, images: nextImages };
    });
    onChange({ ...data, photos: nextPhotos });
  };

  const removeExtraPhoto = (photoIdx, extraIdx) => {
    const targetUrl = data.photos[photoIdx]?.images?.[extraIdx];
    if (targetUrl) deleteImageIfUnused(targetUrl);
    const nextPhotos = data.photos.map((p, i) => {
      if (i !== photoIdx) return p;
      return {
        ...p,
        images: (p.images || []).filter((_, j) => j !== extraIdx),
      };
    });
    onChange({ ...data, photos: nextPhotos });
  };

  const promoteExtraPhotoToCover = (photoIdx, extraIdx) => {
    const nextPhotos = data.photos.map((p, i) => {
      if (i !== photoIdx) return p;
      const nextImages = [...(p.images || [])];
      const selected = nextImages[extraIdx];
      if (!selected) return p;
      nextImages[extraIdx] = p.image || '';
      return {
        ...p,
        image: selected,
        images: nextImages.filter(Boolean),
      };
    });
    onChange({ ...data, photos: nextPhotos });
  };

  const updateYoutubeSection = (field, value) =>
    onChange({
      ...data,
      youtubeSection: { ...data.youtubeSection, [field]: value },
    });

  const updateVideo = (idx, field, value, extraCategory) => {
    const nextVideos = data.videos.map((v, i) =>
      i === idx ? { ...v, [field]: value } : v
    );
    const nextCategories =
      extraCategory &&
      !allCategories.some(
        (c) => c.toLowerCase() === extraCategory.toLowerCase()
      )
        ? [...allCategories, extraCategory]
        : allCategories;

    onChange({ ...data, categories: nextCategories, videos: nextVideos });
  };

  const syncVideoDuration = async (videoRowId, youtubeUrl) => {
    const ytId = extractYouTubeId(youtubeUrl);
    if (!ytId) return;

    setLoadingVideoIds((prev) => ({ ...prev, [videoRowId]: true }));
    try {
      const meta = await fetchYouTubeMetaClient(youtubeUrl);
      if (!meta) return;

      const latest = latestDataRef.current;
      const nextVideos = (latest.videos || []).map((v) => {
        if (v.id !== videoRowId) return v;
        return {
          ...v,
          duration: meta.duration || v.duration || '',
          title: meta.title || v.title || '',
        };
      });

      onChange({ ...latest, videos: nextVideos });
    } finally {
      setLoadingVideoIds((prev) => ({ ...prev, [videoRowId]: false }));
    }
  };

  useEffect(() => {
    if (subTab !== 'videos') return;
    (data.videos || []).forEach((video) => {
      const ytId = extractYouTubeId(video.youtubeUrl);
      if (!ytId) return;
      const cacheKey = `${video.id}:${ytId}`;
      if (fetchedIdsRef.current[cacheKey]) return;
      fetchedIdsRef.current[cacheKey] = true;
      syncVideoDuration(video.id, video.youtubeUrl);
    });
  }, [subTab, data.videos]);

  const addVideo = () => {
    onChange({
      ...data,
      videos: [
        {
          id: `vid-${Date.now()}`,
          category: selectableCategories[0] || 'Tahsin',
          title: '',
          description: '',
          duration: '',
          youtubeUrl: '',
          thumbnail: data.photos?.[0]?.image || '',
        },
        ...data.videos,
      ],
    });
  };

  const removeVideo = (idx) => {
    onChange({
      ...data,
      videos: data.videos.filter((_, i) => i !== idx),
    });
  };

  const subTabs = [
    { key: 'photos', label: 'Foto Gallery', count: data.photos.length },
    { key: 'videos', label: 'Video YouTube', count: data.videos.length },
    {
      key: 'categories',
      label: 'Kategori',
      count: selectableCategories.length,
    },
    { key: 'header', label: 'Header Halaman' },
  ];

  return (
    <div>
      <SubTabBar tabs={subTabs} activeKey={subTab} onChange={setSubTab} />

      {/* 1. FOTO GALLERY */}
      {subTab === 'photos' && (
        <SectionCard
          title={`Daftar Foto Gallery (${data.photos.length})`}
          subtitle="Drag & drop foto baru atau ubah judul & kategori secara cepat"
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
          <div className="grid gap-4 md:grid-cols-2">
            {data.photos.map((photo, idx) => {
              const albumKey = photo.id || `photo-${idx}`;
              const extraImages = Array.isArray(photo.images)
                ? photo.images
                : [];
              const filledExtraCount = extraImages.filter(Boolean).length;
              const totalAlbumCount =
                (photo.image ? 1 : 0) + filledExtraCount;
              const isAlbumOpen = Boolean(expandedAlbums[albumKey]);

              return (
                <div
                  key={albumKey}
                  className="space-y-3 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#B39644]">
                        Foto #{idx + 1}
                      </span>
                      {totalAlbumCount > 1 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF8EF] px-2 py-0.5 text-[10px] font-bold text-[#25612B]">
                          <Images size={10} />
                          {totalAlbumCount} Foto
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      <Trash2 size={13} /> Hapus
                    </button>
                  </div>

                  <ImageUploadField
                    label={photo.title}
                    folder="gallery"
                    value={photo.image}
                    onChange={(url) => updatePhoto(idx, 'image', url)}
                  />

                  {/* Album: Foto Tambahan di dalam 1 Kartu */}
                  <div className="rounded-xl border border-[#D5EBD7] bg-white p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleAlbumExpanded(albumKey)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#25612B] hover:text-[#37853F] cursor-pointer"
                      >
                        <Images size={13} className="text-[#37853F]" />
                        <span>
                          Foto Tambahan Album ({extraImages.length})
                        </span>
                        {isAlbumOpen ? (
                          <ChevronUp size={14} />
                        ) : (
                          <ChevronDown size={14} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => addExtraPhoto(idx, albumKey)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#37853F]/25 bg-[#EEF8EF] px-2.5 py-1 text-[11px] font-semibold text-[#25612B] transition-colors hover:bg-[#37853F] hover:text-white cursor-pointer"
                      >
                        <Plus size={12} />
                        Tambah Foto
                      </button>
                    </div>

                    {/* Preview mini saat panel album tertutup */}
                    {!isAlbumOpen && filledExtraCount > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleAlbumExpanded(albumKey)}
                        className="mt-2 flex flex-wrap items-center gap-1.5 cursor-pointer"
                        title="Klik untuk mengedit foto tambahan"
                      >
                        {extraImages.filter(Boolean).map((url, tIdx) => (
                          <img
                            key={tIdx}
                            src={normalizeImageUrl(url, { width: 320 })}
                            alt=""
                            referrerPolicy="no-referrer"
                            onError={(e) =>
                              handleImageErrorWithDriveFallback(e, url)
                            }
                            className="h-9 w-12 rounded-md border border-[#D5EBD7] object-cover"
                          />
                        ))}
                      </button>
                    )}

                    {/* Editor daftar foto tambahan saat dibuka */}
                    {isAlbumOpen && (
                      <div className="mt-3 space-y-3 border-t border-[#EEF8EF] pt-3">
                        {extraImages.length === 0 ? (
                          <p className="text-[11px] text-slate-500">
                            Belum ada foto tambahan. Klik{' '}
                            <strong>+ Tambah Foto</strong> untuk menambahkan
                            beberapa foto dalam 1 kartu kegiatan ini.
                          </p>
                        ) : (
                          extraImages.map((extraUrl, eIdx) => (
                            <div
                              key={eIdx}
                              className="space-y-2 rounded-lg border border-[#E4F2E5] bg-[#F9FDF9] p-2.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-slate-600">
                                  Foto Album #{eIdx + 2}
                                </span>
                                <div className="flex items-center gap-2">
                                  {extraUrl && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        promoteExtraPhotoToCover(idx, eIdx)
                                      }
                                      title="Jadikan foto utama / sampul kartu"
                                      className="inline-flex items-center gap-1 rounded-md border border-[#D0B566]/60 bg-[#FBF7EC] px-2 py-0.5 text-[10px] font-semibold text-[#8E732B] hover:bg-[#D0B566] hover:text-white cursor-pointer"
                                    >
                                      <Star size={10} />
                                      Jadikan Sampul
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => removeExtraPhoto(idx, eIdx)}
                                    className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                                  >
                                    <Trash2 size={11} />
                                    Hapus
                                  </button>
                                </div>
                              </div>

                              <ImageUploadField
                                label={`${photo.title} #${eIdx + 2}`}
                                folder="gallery"
                                value={extraUrl}
                                onChange={(url) =>
                                  updateExtraPhoto(idx, eIdx, url)
                                }
                              />
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  <Field
                    label="Judul Foto"
                    autoGen={{
                      fieldType: 'title',
                      currentValue: photo.title,
                      context: photo.category,
                      onResult: (val) => updatePhoto(idx, 'title', val),
                    }}
                  >
                    <TextInput
                      value={photo.title}
                      onChange={(e) =>
                        updatePhoto(idx, 'title', e.target.value)
                      }
                    />
                  </Field>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <Field label="Kategori">
                      <CategorySelect
                        value={photo.category}
                        options={selectableCategories}
                        onChange={(val) =>
                          updatePhoto(idx, 'category', val, val)
                        }
                      />
                    </Field>
                    <Field label="Tanggal Foto">
                      <TextInput
                        type="date"
                        value={photo.date || ''}
                        onChange={(e) =>
                          updatePhoto(idx, 'date', e.target.value)
                        }
                      />
                    </Field>
                  </div>

                  <Field
                    label="Keterangan Singkat"
                    autoGen={{
                      fieldType: 'short_description',
                      currentValue: photo.description,
                      context: `${photo.title} (${photo.category})`,
                      onResult: (val) => updatePhoto(idx, 'description', val),
                    }}
                  >
                    <TextInput
                      value={photo.description}
                      onChange={(e) =>
                        updatePhoto(idx, 'description', e.target.value)
                      }
                    />
                  </Field>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {/* 2. VIDEO YOUTUBE */}
      {subTab === 'videos' && (
        <SectionCard
          title={`Section Video YouTube (${data.videos.length})`}
          subtitle="Tempel link video YouTube agar thumbnail, judul & durasi otomatis aktif"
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
          <div className="grid gap-3 md:grid-cols-3">
            <Field
              label="Judul Section YouTube"
              autoGen={{
                fieldType: 'headline',
                currentValue: data.youtubeSection.title,
                context: 'Galeri Video YouTube',
                onResult: (val) => updateYoutubeSection('title', val),
              }}
            >
              <TextInput
                value={data.youtubeSection.title}
                onChange={(e) => updateYoutubeSection('title', e.target.value)}
              />
            </Field>
            <Field
              label="Tombol Channel"
              autoGen={{
                fieldType: 'button',
                currentValue: data.youtubeSection.buttonText,
                context: 'Tombol kunjungi YouTube',
                onResult: (val) => updateYoutubeSection('buttonText', val),
              }}
            >
              <TextInput
                value={data.youtubeSection.buttonText}
                onChange={(e) =>
                  updateYoutubeSection('buttonText', e.target.value)
                }
              />
            </Field>
            <Field
              label="Deskripsi Singkat"
              autoGen={{
                fieldType: 'short_description',
                currentValue: data.youtubeSection.description,
                context: data.youtubeSection.title,
                onResult: (val) => updateYoutubeSection('description', val),
              }}
            >
              <TextInput
                value={data.youtubeSection.description}
                onChange={(e) =>
                  updateYoutubeSection('description', e.target.value)
                }
              />
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {data.videos.map((video, idx) => {
              const ytId = extractYouTubeId(video.youtubeUrl);
              const previewUrl = ytId
                ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`
                : video.thumbnail;

              return (
                <div
                  key={video.id || idx}
                  className="space-y-3 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#B39644]">
                      <Youtube size={14} className="text-[#37853F]" />
                      Video #{idx + 1}
                      {ytId && (
                        <span className="rounded bg-[#EEF8EF] px-2 py-0.5 text-[10px] text-[#37853F]">
                          ID: {ytId}
                        </span>
                      )}
                      {loadingVideoIds[video.id] ? (
                        <span className="inline-flex items-center gap-1 rounded bg-[#FBF7EC] px-2 py-0.5 text-[10px] text-[#8E732B]">
                          <Loader2 size={10} className="animate-spin" />
                          Ambil durasi...
                        </span>
                      ) : (
                        video.duration && (
                          <span className="inline-flex items-center gap-1 rounded bg-[#FBF7EC] px-2 py-0.5 text-[10px] text-[#8E732B]">
                            <Clock size={10} />
                            {video.duration}
                          </span>
                        )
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

                  <div className="flex items-center gap-3">
                    {previewUrl && (
                      <img
                        src={previewUrl}
                        alt={video.title}
                        className="h-16 w-28 shrink-0 rounded-lg border border-[#D5EBD7] object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <Field
                        label="Link Video YouTube"
                        hint="Thumbnail, judul & durasi otomatis diambil dari YouTube"
                      >
                        <TextInput
                          value={video.youtubeUrl || ''}
                          onChange={(e) => {
                            const nextUrl = e.target.value;
                            updateVideo(idx, 'youtubeUrl', nextUrl);
                            const nextId = extractYouTubeId(nextUrl);
                            if (nextId) {
                              fetchedIdsRef.current[`${video.id}:${nextId}`] =
                                true;
                              syncVideoDuration(video.id, nextUrl);
                            }
                          }}
                          placeholder="https://youtu.be/... atau /live/..."
                        />
                      </Field>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#D5EBD7] bg-white px-3.5 py-2.5">
                    <p className="text-[10px] font-bold tracking-wider text-[#B39644] uppercase">
                      Judul Otomatis dari YouTube
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-800">
                      {loadingVideoIds[video.id]
                        ? 'Mengambil judul dari YouTube...'
                        : video.title ||
                          'Tempel link YouTube di atas untuk memuat judul otomatis'}
                    </p>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <Field label="Kategori">
                      <CategorySelect
                        value={video.category}
                        options={selectableCategories}
                        onChange={(val) =>
                          updateVideo(idx, 'category', val, val)
                        }
                      />
                    </Field>
                    <Field
                      label="Keterangan"
                      autoGen={{
                        fieldType: 'short_description',
                        currentValue: video.description,
                        context: `${video.title || video.category}`,
                        onResult: (val) => updateVideo(idx, 'description', val),
                      }}
                    >
                      <TextInput
                        value={video.description}
                        onChange={(e) =>
                          updateVideo(idx, 'description', e.target.value)
                        }
                      />
                    </Field>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {/* 3. KELOLA KATEGORI */}
      {subTab === 'categories' && (
        <SectionCard
          title={`Kelola Kategori Gallery (${selectableCategories.length})`}
          subtitle="Kategori otomatis menjadi tab filter di halaman Gallery & pilihan dropdown Foto/Video"
        >
          <div className="flex flex-wrap gap-2">
            {selectableCategories.map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D5EBD7] bg-[#EEF8EF] px-3.5 py-1.5 text-xs font-semibold text-[#25612B]"
              >
                <Tag size={12} className="text-[#37853F]" />
                {cat}
                {selectableCategories.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeCategory(cat)}
                    aria-label={`Hapus kategori ${cat}`}
                    className="ml-0.5 rounded-full p-0.5 text-[#37853F]/70 hover:bg-red-100 hover:text-red-600 cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                )}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <TextInput
              value={newCategoryInput}
              onChange={(e) => setNewCategoryInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCategoryTop();
                }
              }}
              placeholder="Tulis nama kategori baru (mis. Kajian, Wisuda, Ekstrakurikuler)..."
              className="min-w-[220px] flex-1"
            />
            <button
              type="button"
              onClick={handleAddCategoryTop}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#37853F] to-[#4FC359] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:brightness-105 cursor-pointer"
            >
              <Plus size={15} />
              Tambah Kategori
            </button>
          </div>
        </SectionCard>
      )}

      {/* 4. HEADER */}
      {subTab === 'header' && (
        <SectionCard
          title="Header Halaman Gallery"
          subtitle="Judul & pengantar halaman /gallery"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Badge"
              autoGen={{
                fieldType: 'badge',
                currentValue: data.header.badge,
                context: 'Halaman Gallery Sahabat Quran',
                onResult: (val) => updateHeader('badge', val),
              }}
            >
              <TextInput
                value={data.header.badge}
                onChange={(e) => updateHeader('badge', e.target.value)}
              />
            </Field>
            <Field
              label="Judul Halaman"
              autoGen={{
                fieldType: 'headline',
                currentValue: data.header.title,
                context: 'Gallery Kegiatan & Lingkungan Belajar',
                onResult: (val) => updateHeader('title', val),
              }}
            >
              <TextInput
                value={data.header.title}
                onChange={(e) => updateHeader('title', e.target.value)}
              />
            </Field>
          </div>
          <Field
            label="Deskripsi"
            autoGen={{
              fieldType: 'description',
              currentValue: data.header.subtitle,
              context: data.header.title,
              onResult: (val) => updateHeader('subtitle', val),
            }}
          >
            <TextArea
              rows={2}
              value={data.header.subtitle}
              onChange={(e) => updateHeader('subtitle', e.target.value)}
            />
          </Field>
        </SectionCard>
      )}
    </div>
  );
}
