import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  Field,
  SectionCard,
  SubTabBar,
  TextArea,
  TextInput,
} from '@/components/admin/AdminField';

export default function ProgramsEditor({ data, onChange }) {
  const [subTab, setSubTab] = useState(data.items[0]?.id || 'header');

  const updateHeader = (field, value) =>
    onChange({ ...data, header: { ...data.header, [field]: value } });

  const updateProgram = (idx, field, value) => {
    const next = data.items.map((item, i) =>
      i === idx ? { ...item, [field]: value } : item
    );
    onChange({ ...data, items: next });
  };

  const updateTrack = (pIdx, tIdx, field, value) => {
    const nextTracks = data.items[pIdx].tracks.map((t, i) =>
      i === tIdx ? { ...t, [field]: value } : t
    );
    updateProgram(pIdx, 'tracks', nextTracks);
  };

  const addTrack = (pIdx) => {
    updateProgram(pIdx, 'tracks', [
      ...data.items[pIdx].tracks,
      { name: 'Jalur Kelas Baru', detail: '' },
    ]);
  };

  const removeTrack = (pIdx, tIdx) => {
    updateProgram(
      pIdx,
      'tracks',
      data.items[pIdx].tracks.filter((_, i) => i !== tIdx)
    );
  };

  const addProgram = () => {
    const nextNum = String(data.items.length + 1).padStart(2, '0');
    const newId = `program-${Date.now()}`;
    onChange({
      ...data,
      items: [
        ...data.items,
        {
          id: newId,
          queryValue: 'Program Baru',
          badge: `Program ${nextNum}`,
          title: 'Program Baru',
          subtitle: 'Subjudul singkat program baru',
          description: '',
          tracks: [{ name: 'Kelas Utama', detail: '' }],
          benefits: ['Keunggulan program'],
        },
      ],
    });
    setSubTab(newId);
  };

  const removeProgram = (pIdx) => {
    const nextItems = data.items.filter((_, i) => i !== pIdx);
    onChange({ ...data, items: nextItems });
    setSubTab(nextItems[0]?.id || 'header');
  };

  const subTabs = [
    ...data.items.map((item, idx) => ({
      key: item.id || String(idx),
      label: item.title || `Program ${idx + 1}`,
    })),
    { key: 'header', label: 'Header Halaman' },
  ];

  const activeProgramIdx = data.items.findIndex(
    (item, idx) => (item.id || String(idx)) === subTab
  );
  const activeProgram =
    activeProgramIdx >= 0 ? data.items[activeProgramIdx] : null;

  return (
    <div>
      <SubTabBar
        tabs={subTabs}
        activeKey={subTab}
        onChange={setSubTab}
        rightAction={
          <button
            type="button"
            onClick={addProgram}
            className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#37853F] to-[#4FC359] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105 cursor-pointer"
          >
            <Plus size={14} /> Tambah Program
          </button>
        }
      />

      {subTab === 'header' && (
        <SectionCard
          title="Header Halaman Program"
          subtitle="Banner atas halaman /program"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Badge"
              autoGen={{
                fieldType: 'badge',
                currentValue: data.header.badge,
                context: 'Halaman Program Pendidikan',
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
                context: 'Tahsin, Pesantren Tahfizh & PKBM Paket A, B, C',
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
            label="Subjudul"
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

      {activeProgram && (
        <SectionCard
          title={`${activeProgram.badge} — ${activeProgram.title}`}
          subtitle="Detail kurikulum, jalur kelas, dan keunggulan program"
          action={
            data.items.length > 1 && (
              <button
                type="button"
                onClick={() => removeProgram(activeProgramIdx)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 cursor-pointer"
              >
                <Trash2 size={13} /> Hapus Program
              </button>
            )
          }
        >
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Kiri: Info Dasar */}
            <div className="space-y-4 lg:col-span-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Badge">
                  <TextInput
                    value={activeProgram.badge}
                    onChange={(e) =>
                      updateProgram(activeProgramIdx, 'badge', e.target.value)
                    }
                  />
                </Field>
                <Field
                  label="Nama Program"
                  autoGen={{
                    fieldType: 'title',
                    currentValue: activeProgram.title,
                    context: activeProgram.badge,
                    onResult: (val) =>
                      updateProgram(activeProgramIdx, 'title', val),
                  }}
                >
                  <TextInput
                    value={activeProgram.title}
                    onChange={(e) =>
                      updateProgram(activeProgramIdx, 'title', e.target.value)
                    }
                  />
                </Field>
              </div>

              <Field
                label="Subjudul Singkat"
                autoGen={{
                  fieldType: 'short_description',
                  currentValue: activeProgram.subtitle,
                  context: activeProgram.title,
                  onResult: (val) =>
                    updateProgram(activeProgramIdx, 'subtitle', val),
                }}
              >
                <TextInput
                  value={activeProgram.subtitle}
                  onChange={(e) =>
                    updateProgram(activeProgramIdx, 'subtitle', e.target.value)
                  }
                />
              </Field>

              <Field
                label="Deskripsi Lengkap"
                autoGen={{
                  fieldType: 'description',
                  currentValue: activeProgram.description,
                  context: activeProgram.title,
                  onResult: (val) =>
                    updateProgram(activeProgramIdx, 'description', val),
                }}
              >
                <TextArea
                  rows={4}
                  value={activeProgram.description}
                  onChange={(e) =>
                    updateProgram(
                      activeProgramIdx,
                      'description',
                      e.target.value
                    )
                  }
                />
              </Field>

              <Field
                label="Keunggulan Program"
                hint="Satu keunggulan per baris (Enter)"
                autoGen={{
                  fieldType: 'bullets',
                  currentValue: (activeProgram.benefits || []).join('\n'),
                  context: activeProgram.title,
                  onResult: (val) =>
                    updateProgram(
                      activeProgramIdx,
                      'benefits',
                      val.split('\n').filter((line) => line.trim())
                    ),
                }}
              >
                <TextArea
                  rows={4}
                  value={(activeProgram.benefits || []).join('\n')}
                  onChange={(e) =>
                    updateProgram(
                      activeProgramIdx,
                      'benefits',
                      e.target.value.split('\n').filter((line) => line.trim())
                    )
                  }
                />
              </Field>
            </div>

            {/* Kanan: Jalur Kelas */}
            <div className="space-y-3 lg:col-span-7">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold tracking-wider text-[#37853F] uppercase">
                  Jalur / Kelas Belajar ({activeProgram.tracks.length})
                </p>
                <button
                  type="button"
                  onClick={() => addTrack(activeProgramIdx)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#EEF8EF] px-3 py-1.5 text-xs font-semibold text-[#37853F] hover:bg-[#37853F] hover:text-white cursor-pointer"
                >
                  <Plus size={14} /> Tambah Kelas
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {activeProgram.tracks.map((track, tIdx) => (
                  <div
                    key={tIdx}
                    className="space-y-2.5 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#B39644]">
                        Kelas #{tIdx + 1}
                      </span>
                      {activeProgram.tracks.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeTrack(activeProgramIdx, tIdx)}
                          className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                    <Field
                      label="Nama Kelas"
                      autoGen={{
                        fieldType: 'title',
                        currentValue: track.name,
                        context: activeProgram.title,
                        onResult: (val) =>
                          updateTrack(activeProgramIdx, tIdx, 'name', val),
                      }}
                    >
                      <TextInput
                        value={track.name}
                        onChange={(e) =>
                          updateTrack(
                            activeProgramIdx,
                            tIdx,
                            'name',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                    <Field
                      label="Penjelasan"
                      autoGen={{
                        fieldType: 'short_description',
                        currentValue: track.detail,
                        context: `${activeProgram.title} - ${track.name}`,
                        onResult: (val) =>
                          updateTrack(activeProgramIdx, tIdx, 'detail', val),
                      }}
                    >
                      <TextArea
                        rows={3}
                        value={track.detail}
                        onChange={(e) =>
                          updateTrack(
                            activeProgramIdx,
                            tIdx,
                            'detail',
                            e.target.value
                          )
                        }
                      />
                    </Field>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>
      )}
    </div>
  );
}
