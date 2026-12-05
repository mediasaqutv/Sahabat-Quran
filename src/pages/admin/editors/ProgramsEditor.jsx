import { Plus, Trash2 } from 'lucide-react';
import {
  Field,
  SectionCard,
  TextArea,
  TextInput,
} from '@/components/admin/AdminField';

export default function ProgramsEditor({ data, onChange }) {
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

  return (
    <div className="space-y-6">
      <SectionCard
        title="Header Halaman Program"
        subtitle="Banner atas halaman /program"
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
        <Field label="Subjudul">
          <TextArea
            rows={2}
            value={data.header.subtitle}
            onChange={(e) => updateHeader('subtitle', e.target.value)}
          />
        </Field>
      </SectionCard>

      {data.items.map((program, pIdx) => (
        <SectionCard
          key={program.id || pIdx}
          title={`${program.badge} — ${program.title}`}
          subtitle="Detail kurikulum, jalur belajar, dan keunggulan program"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Badge Program">
              <TextInput
                value={program.badge}
                onChange={(e) => updateProgram(pIdx, 'badge', e.target.value)}
              />
            </Field>
            <Field label="Nama Program">
              <TextInput
                value={program.title}
                onChange={(e) => updateProgram(pIdx, 'title', e.target.value)}
              />
            </Field>
          </div>

          <Field label="Subjudul Singkat">
            <TextInput
              value={program.subtitle}
              onChange={(e) => updateProgram(pIdx, 'subtitle', e.target.value)}
            />
          </Field>

          <Field label="Deskripsi Lengkap">
            <TextArea
              rows={3}
              value={program.description}
              onChange={(e) =>
                updateProgram(pIdx, 'description', e.target.value)
              }
            />
          </Field>

          <div className="border-t border-[#EEF8EF] pt-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold tracking-wider text-[#37853F] uppercase">
                Jalur / Kelas Belajar
              </p>
              <button
                type="button"
                onClick={() => addTrack(pIdx)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#EEF8EF] px-3 py-1.5 text-xs font-semibold text-[#37853F] hover:bg-[#37853F] hover:text-white cursor-pointer"
              >
                <Plus size={14} /> Tambah Kelas
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {program.tracks.map((track, tIdx) => (
                <div
                  key={tIdx}
                  className="space-y-2.5 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#B39644]">
                      Kelas #{tIdx + 1}
                    </span>
                    {program.tracks.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTrack(pIdx, tIdx)}
                        className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  <Field label="Nama Kelas">
                    <TextInput
                      value={track.name}
                      onChange={(e) =>
                        updateTrack(pIdx, tIdx, 'name', e.target.value)
                      }
                    />
                  </Field>
                  <Field label="Penjelasan">
                    <TextArea
                      rows={3}
                      value={track.detail}
                      onChange={(e) =>
                        updateTrack(pIdx, tIdx, 'detail', e.target.value)
                      }
                    />
                  </Field>
                </div>
              ))}
            </div>
          </div>

          <Field
            label="Keunggulan Program"
            hint="Satu keunggulan per baris (tekan Enter untuk menambah baris)"
          >
            <TextArea
              rows={4}
              value={(program.benefits || []).join('\n')}
              onChange={(e) =>
                updateProgram(
                  pIdx,
                  'benefits',
                  e.target.value.split('\n').filter((line) => line.trim())
                )
              }
            />
          </Field>
        </SectionCard>
      ))}
    </div>
  );
}
