import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  Field,
  SectionCard,
  SubTabBar,
  TextArea,
  TextInput,
} from '@/components/admin/AdminField';

export default function AboutEditor({ data, onChange }) {
  const [subTab, setSubTab] = useState('values');

  const updateHeader = (field, value) =>
    onChange({ ...data, header: { ...data.header, [field]: value } });

  const updateValue = (idx, field, value) => {
    const next = data.values.map((item, i) =>
      i === idx ? { ...item, [field]: value } : item
    );
    onChange({ ...data, values: next });
  };

  const addValue = () => {
    onChange({
      ...data,
      values: [...data.values, { title: 'Nilai Baru', description: '' }],
    });
  };

  const removeValue = (idx) => {
    onChange({
      ...data,
      values: data.values.filter((_, i) => i !== idx),
    });
  };

  const subTabs = [
    { key: 'values', label: 'Visi, Misi & Nilai', count: data.values.length },
    { key: 'header', label: 'Header Halaman' },
  ];

  return (
    <div>
      <SubTabBar tabs={subTabs} activeKey={subTab} onChange={setSubTab} />

      {subTab === 'values' && (
        <SectionCard
          title={`Kartu Visi, Misi & Nilai (${data.values.length})`}
          subtitle="Poin-poin utama profil Sahabat Qur'an"
          action={
            <button
              type="button"
              onClick={addValue}
              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#37853F] to-[#4FC359] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105 cursor-pointer"
            >
              <Plus size={14} /> Tambah Kartu
            </button>
          }
        >
          <div className="grid gap-4 md:grid-cols-3">
            {data.values.map((item, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#B39644]">
                    Kartu #{idx + 1}
                  </span>
                  {data.values.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeValue(idx)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      <Trash2 size={13} /> Hapus
                    </button>
                  )}
                </div>
                <Field
                  label="Judul Kartu"
                  autoGen={{
                    fieldType: 'title',
                    currentValue: item.title,
                    context: 'Visi Misi & Nilai Lembaga Sahabat Quran',
                    onResult: (val) => updateValue(idx, 'title', val),
                  }}
                >
                  <TextInput
                    value={item.title}
                    onChange={(e) => updateValue(idx, 'title', e.target.value)}
                  />
                </Field>
                <Field
                  label="Isi Penjelasan"
                  autoGen={{
                    fieldType: 'description',
                    currentValue: item.description,
                    context: item.title,
                    onResult: (val) => updateValue(idx, 'description', val),
                  }}
                >
                  <TextArea
                    rows={4}
                    value={item.description}
                    onChange={(e) =>
                      updateValue(idx, 'description', e.target.value)
                    }
                  />
                </Field>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {subTab === 'header' && (
        <SectionCard
          title="Header Halaman Tentang"
          subtitle="Banner atas halaman /tentang"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Badge"
              autoGen={{
                fieldType: 'badge',
                currentValue: data.header.badge,
                context: 'Profil Lembaga Sahabat Quran',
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
                context: 'Tentang Sahabat Quran',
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
