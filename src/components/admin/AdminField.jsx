import { useRef, useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { useSiteContent } from '@/context/ContentContext';

export function SectionCard({ title, subtitle, action, children }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#D5EBD7] bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF8EF] bg-[#F9FDF9] px-5 py-4 sm:px-6">
        <div>
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      <div className="space-y-4 p-5 sm:p-6">{children}</div>
    </div>
  );
}

export function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {hint && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
}

export function TextInput({ className = '', ...props }) {
  return (
    <input
      className={`w-full rounded-xl border border-[#D5EBD7] bg-[#FBFDFB] px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#37853F] focus:bg-white focus:outline-none ${className}`}
      {...props}
    />
  );
}

export function TextArea({ className = '', rows = 3, ...props }) {
  return (
    <textarea
      rows={rows}
      className={`w-full rounded-xl border border-[#D5EBD7] bg-[#FBFDFB] px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#37853F] focus:bg-white focus:outline-none ${className}`}
      {...props}
    />
  );
}

export function ImageUploadField({
  value,
  onChange,
  folder = 'general',
  label = 'Foto',
}) {
  const inputRef = useRef(null);
  const { uploadImage } = useSiteContent();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await uploadImage(file, folder);
      onChange(url);
    } catch (err) {
      setError(err?.message || 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-3">
        {value && (
          <img
            src={value}
            alt={label}
            className="h-16 w-24 shrink-0 rounded-xl border border-[#D5EBD7] object-cover"
          />
        )}
        <div className="flex min-w-[200px] flex-1 flex-col gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#37853F]/30 bg-[#EEF8EF] px-3 py-1.5 text-xs font-semibold text-[#37853F] transition-colors hover:bg-[#37853F] hover:text-white cursor-pointer disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Upload size={14} />
              )}
              {uploading ? 'Mengunggah...' : 'Upload Foto'}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
          </div>
          <TextInput
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Atau tempel URL gambar..."
            className="py-1.5 text-xs"
          />
        </div>
      </div>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
