import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  Field,
  SectionCard,
  SubTabBar,
  TextArea,
  TextInput,
} from '@/components/admin/AdminField';
import { CONTACT_INFO } from '@/data/contact';

export default function ContactEditor({ data, onChange }) {
  const [subTab, setSubTab] = useState('info');

  const updateHeader = (field, value) =>
    onChange({ ...data, header: { ...data.header, [field]: value } });

  const updateInfo = (field, value) =>
    onChange({ ...data, info: { ...data.info, [field]: value } });

  const updateHour = (idx, field, value) => {
    const next = data.info.hoursDetail.map((h, i) =>
      i === idx ? { ...h, [field]: value } : h
    );
    updateInfo('hoursDetail', next);
  };

  const addHour = () => {
    updateInfo('hoursDetail', [
      ...data.info.hoursDetail,
      { day: 'Hari Baru', time: '08.00 – 15.00 WIB' },
    ]);
  };

  const removeHour = (idx) => {
    updateInfo(
      'hoursDetail',
      data.info.hoursDetail.filter((_, i) => i !== idx)
    );
  };

  const savedSocials = data.info.socials || [];
  const socialsList = [
    ...savedSocials,
    ...CONTACT_INFO.socials.filter(
      (def) =>
        !savedSocials.some(
          (item) =>
            String(item?.name || '').toLowerCase() === def.name.toLowerCase()
        )
    ),
  ];

  const updateSocial = (idx, field, value) => {
    const next = socialsList.map((s, i) =>
      i === idx ? { ...s, [field]: value } : s
    );
    updateInfo('socials', next);
  };

  const updateWaCard = (field, value) =>
    onChange({
      ...data,
      whatsappCard: { ...data.whatsappCard, [field]: value },
    });

  const updateWaProgram = (idx, field, value) => {
    const next = (data.whatsappCard.programs || []).map((p, i) =>
      i === idx ? { ...p, [field]: value } : p
    );
    updateWaCard('programs', next);
  };

  const addWaProgram = () => {
    updateWaCard('programs', [
      ...(data.whatsappCard.programs || []),
      {
        label: 'Program Baru',
        detail: 'Info pendaftaran & jadwal belajar',
        whatsappNumber: '',
        whatsappDisplay: '',
      },
    ]);
  };

  const removeWaProgram = (idx) => {
    updateWaCard(
      'programs',
      (data.whatsappCard.programs || []).filter((_, i) => i !== idx)
    );
  };

  const subTabs = [
    { key: 'info', label: 'WhatsApp, Alamat & Peta' },
    {
      key: 'hours',
      label: 'Jam Layanan',
      count: data.info.hoursDetail.length,
    },
    { key: 'social', label: 'Media Sosial & Footer' },
    {
      key: 'whatsapp',
      label: 'Kartu WA & Header',
      count: (data.whatsappCard.programs || []).length,
    },
  ];

  return (
    <div>
      <SubTabBar tabs={subTabs} activeKey={subTab} onChange={setSubTab} />

      {subTab === 'info' && (
        <SectionCard
          title="Kontak, Alamat & Google Maps"
          subtitle="Otomatis terhubung ke tombol Chat Admin, halaman Kontak, dan Footer"
        >
          <div className="grid gap-4 md:grid-cols-3">
            <Field
              label="Nomor WA (Angka 62...)"
              hint="Contoh: 6282167003623"
            >
              <TextInput
                value={data.info.whatsappNumber}
                onChange={(e) => updateInfo('whatsappNumber', e.target.value)}
              />
            </Field>
            <Field label="Tampilan Nomor WA">
              <TextInput
                value={data.info.whatsappDisplay}
                onChange={(e) => updateInfo('whatsappDisplay', e.target.value)}
              />
            </Field>
            <Field label="Email Resmi">
              <TextInput
                type="email"
                value={data.info.email}
                onChange={(e) => updateInfo('email', e.target.value)}
              />
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Alamat Sekretariat">
              <TextArea
                rows={3}
                value={data.info.address}
                onChange={(e) => updateInfo('address', e.target.value)}
              />
            </Field>
            <div className="space-y-3">
              <Field label="URL Embed Google Maps (src iframe)">
                <TextInput
                  value={data.info.mapsEmbedUrl}
                  onChange={(e) => updateInfo('mapsEmbedUrl', e.target.value)}
                />
              </Field>
              <Field label="Link Buka Google Maps">
                <TextInput
                  value={data.info.mapsLinkUrl}
                  onChange={(e) => updateInfo('mapsLinkUrl', e.target.value)}
                />
              </Field>
            </div>
          </div>
        </SectionCard>
      )}

      {subTab === 'hours' && (
        <SectionCard
          title="Jam Layanan Admin"
          subtitle="Tampil di halaman Kontak dan kolom Footer"
          action={
            <button
              type="button"
              onClick={addHour}
              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#37853F] to-[#4FC359] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105 cursor-pointer"
            >
              <Plus size={14} /> Tambah Jadwal
            </button>
          }
        >
          <div className="grid gap-3 md:grid-cols-3">
            {data.info.hoursDetail.map((item, idx) => (
              <div
                key={idx}
                className="space-y-2.5 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#B39644]">
                    Jadwal #{idx + 1}
                  </span>
                  {data.info.hoursDetail.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeHour(idx)}
                      aria-label="Hapus jadwal"
                      className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <Field label="Hari">
                  <TextInput
                    value={item.day}
                    onChange={(e) => updateHour(idx, 'day', e.target.value)}
                  />
                </Field>
                <Field label="Jam Operasional">
                  <TextInput
                    value={item.time}
                    onChange={(e) => updateHour(idx, 'time', e.target.value)}
                  />
                </Field>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {subTab === 'social' && (
        <SectionCard
          title="Media Sosial & Deskripsi Footer"
          subtitle="Tautan Instagram, YouTube, Facebook, TikTok, serta ringkasan di Footer"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {socialsList.map((social, idx) => (
              <div
                key={social.name || idx}
                className="space-y-2.5 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
              >
                <p className="text-xs font-bold text-[#37853F]">
                  {social.name}
                </p>
                <Field label="Username / Nama">
                  <TextInput
                    value={social.handle}
                    onChange={(e) =>
                      updateSocial(idx, 'handle', e.target.value)
                    }
                  />
                </Field>
                <Field label="Link URL">
                  <TextInput
                    value={social.href}
                    onChange={(e) => updateSocial(idx, 'href', e.target.value)}
                  />
                </Field>
              </div>
            ))}
          </div>

          <Field
            label="Deskripsi Singkat di Footer"
            autoGen={{
              fieldType: 'footer_desc',
              currentValue: data.footerDescription,
              context: "Footer website Sahabat Qur'an Depok",
              onResult: (val) =>
                onChange({ ...data, footerDescription: val }),
            }}
          >
            <TextArea
              rows={2}
              value={data.footerDescription}
              onChange={(e) =>
                onChange({ ...data, footerDescription: e.target.value })
              }
            />
          </Field>
        </SectionCard>
      )}

      {subTab === 'whatsapp' && (
        <SectionCard
          title="Kartu Pendaftaran WhatsApp & Header Kontak"
          subtitle="Daftar pilihan program cepat di halaman /kontak"
          action={
            <button
              type="button"
              onClick={addWaProgram}
              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#37853F] to-[#4FC359] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105 cursor-pointer"
            >
              <Plus size={14} /> Tambah Kategori
            </button>
          }
        >
          <div className="grid gap-4 md:grid-cols-3">
            <Field
              label="Badge Header"
              autoGen={{
                fieldType: 'badge',
                currentValue: data.header.badge,
                context: 'Halaman Kontak Sahabat Quran',
                onResult: (val) => updateHeader('badge', val),
              }}
            >
              <TextInput
                value={data.header.badge}
                onChange={(e) => updateHeader('badge', e.target.value)}
              />
            </Field>
            <Field
              label="Judul Header"
              autoGen={{
                fieldType: 'headline',
                currentValue: data.header.title,
                context: 'Hubungi & Daftar via WhatsApp',
                onResult: (val) => updateHeader('title', val),
              }}
            >
              <TextInput
                value={data.header.title}
                onChange={(e) => updateHeader('title', e.target.value)}
              />
            </Field>
            <Field
              label="Judul Kartu WhatsApp"
              autoGen={{
                fieldType: 'title',
                currentValue: data.whatsappCard.title,
                context: 'Chat Admin WhatsApp Sahabat Quran',
                onResult: (val) => updateWaCard('title', val),
              }}
            >
              <TextInput
                value={data.whatsappCard.title}
                onChange={(e) => updateWaCard('title', e.target.value)}
              />
            </Field>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {(data.whatsappCard.programs || []).map((prog, idx) => (
              <div
                key={idx}
                className="space-y-2.5 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#B39644]">
                    Pilihan #{idx + 1}
                  </span>
                  {(data.whatsappCard.programs || []).length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeWaProgram(idx)}
                      aria-label="Hapus kategori program"
                      className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <Field
                  label="Nama Program"
                  autoGen={{
                    fieldType: 'title',
                    currentValue: prog.label,
                    context: 'Program pendaftaran WhatsApp',
                    onResult: (val) => updateWaProgram(idx, 'label', val),
                  }}
                >
                  <TextInput
                    value={prog.label}
                    onChange={(e) =>
                      updateWaProgram(idx, 'label', e.target.value)
                    }
                  />
                </Field>
                <Field
                  label="Keterangan Singkat"
                  autoGen={{
                    fieldType: 'short_description',
                    currentValue: prog.detail,
                    context: prog.label,
                    onResult: (val) => updateWaProgram(idx, 'detail', val),
                  }}
                >
                  <TextInput
                    value={prog.detail}
                    onChange={(e) =>
                      updateWaProgram(idx, 'detail', e.target.value)
                    }
                  />
                </Field>
                <Field
                  label="Nomor WA Khusus Program"
                  hint="Kosongkan untuk ikut nomor WA utama (boleh ketik 08... atau 628...)"
                >
                  <TextInput
                    value={prog.whatsappNumber || ''}
                    onChange={(e) =>
                      updateWaProgram(idx, 'whatsappNumber', e.target.value)
                    }
                    placeholder="Contoh: 082167003623"
                  />
                </Field>
                <Field label="Tampilan Nomor WA (Opsional)">
                  <TextInput
                    value={prog.whatsappDisplay || ''}
                    onChange={(e) =>
                      updateWaProgram(idx, 'whatsappDisplay', e.target.value)
                    }
                    placeholder="Otomatis diformat jika kosong"
                  />
                </Field>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}
