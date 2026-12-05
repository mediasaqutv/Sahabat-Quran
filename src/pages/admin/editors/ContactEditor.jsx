import { Plus, Trash2 } from 'lucide-react';
import {
  Field,
  SectionCard,
  TextArea,
  TextInput,
} from '@/components/admin/AdminField';

export default function ContactEditor({ data, onChange }) {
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

  const updateSocial = (idx, field, value) => {
    const next = data.info.socials.map((s, i) =>
      i === idx ? { ...s, [field]: value } : s
    );
    updateInfo('socials', next);
  };

  const updateWaCard = (field, value) =>
    onChange({
      ...data,
      whatsappCard: { ...data.whatsappCard, [field]: value },
    });

  return (
    <div className="space-y-6">
      <SectionCard
        title="Header Halaman Kontak"
        subtitle="Banner atas halaman /kontak"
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

      <SectionCard
        title="Kontak, Alamat & Google Maps"
        subtitle="Otomatis terhubung ke tombol Chat Admin, halaman Kontak, dan Footer"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Nomor WhatsApp (Format Internasional)"
            hint="Angka saja diawali 62, contoh: 6282167003623"
          >
            <TextInput
              value={data.info.whatsappNumber}
              onChange={(e) => updateInfo('whatsappNumber', e.target.value)}
            />
          </Field>
          <Field
            label="Tampilan Nomor WhatsApp"
            hint="Format yang ditampilkan ke pengunjung, misal +62 821-6700-3623"
          >
            <TextInput
              value={data.info.whatsappDisplay}
              onChange={(e) => updateInfo('whatsappDisplay', e.target.value)}
            />
          </Field>
        </div>

        <Field label="Email Resmi">
          <TextInput
            type="email"
            value={data.info.email}
            onChange={(e) => updateInfo('email', e.target.value)}
          />
        </Field>

        <Field label="Alamat Sekretariat">
          <TextArea
            rows={2}
            value={data.info.address}
            onChange={(e) => updateInfo('address', e.target.value)}
          />
        </Field>

        <Field
          label="URL Embed Google Maps (src iframe)"
          hint="Ambil isi atribut src='...' dari Google Maps -> Bagikan -> Sematkan peta"
        >
          <TextArea
            rows={2}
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
      </SectionCard>

      <SectionCard
        title="Jam Layanan Admin"
        subtitle="Tampil di halaman Kontak dan kolom Footer"
        action={
          <button
            type="button"
            onClick={addHour}
            className="inline-flex items-center gap-1 rounded-lg bg-[#EEF8EF] px-3 py-1.5 text-xs font-semibold text-[#37853F] hover:bg-[#37853F] hover:text-white cursor-pointer"
          >
            <Plus size={14} /> Tambah Jadwal
          </button>
        }
      >
        <div className="space-y-3">
          {data.info.hoursDetail.map((item, idx) => (
            <div
              key={idx}
              className="grid items-end gap-3 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-3.5 sm:grid-cols-12"
            >
              <div className="sm:col-span-5">
                <Field label="Hari">
                  <TextInput
                    value={item.day}
                    onChange={(e) => updateHour(idx, 'day', e.target.value)}
                  />
                </Field>
              </div>
              <div className="sm:col-span-6">
                <Field label="Jam Operasional">
                  <TextInput
                    value={item.time}
                    onChange={(e) => updateHour(idx, 'time', e.target.value)}
                  />
                </Field>
              </div>
              <div className="flex justify-end sm:col-span-1">
                {data.info.hoursDetail.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeHour(idx)}
                    aria-label="Hapus jadwal"
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Media Sosial & Footer"
        subtitle="Tautan Instagram, YouTube, Facebook, serta ringkasan di Footer"
      >
        <div className="space-y-3">
          {data.info.socials.map((social, idx) => (
            <div
              key={social.name || idx}
              className="grid gap-3 rounded-xl border border-[#D5EBD7] bg-[#F9FDF9] p-3.5 sm:grid-cols-3"
            >
              <Field label="Platform">
                <TextInput value={social.name} disabled className="opacity-75" />
              </Field>
              <Field label="Username / Nama Channel">
                <TextInput
                  value={social.handle}
                  onChange={(e) => updateSocial(idx, 'handle', e.target.value)}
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

        <Field label="Deskripsi Singkat di Footer">
          <TextArea
            rows={2}
            value={data.footerDescription}
            onChange={(e) =>
              onChange({ ...data, footerDescription: e.target.value })
            }
          />
        </Field>

        <Field label="Judul Kartu WhatsApp di Halaman Kontak">
          <TextInput
            value={data.whatsappCard.title}
            onChange={(e) => updateWaCard('title', e.target.value)}
          />
        </Field>
      </SectionCard>
    </div>
  );
}
