import { useRef, useState } from 'react';
import { Loader2, Plus, Sparkles, Upload } from 'lucide-react';
import { useSiteContent } from '@/context/ContentContext';
import { requestAutoGenerate } from '@/services/aiGenerate';

export function SubTabBar({ tabs, activeKey, onChange, rightAction }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D5EBD7] bg-white p-2 shadow-xs">
      <div className="flex flex-wrap items-center gap-1.5">
        {tabs.map((tab) => {
          const isActive = activeKey === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onChange(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-[#37853F] to-[#4FC359] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-[#EEF8EF] hover:text-[#25612B]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#EEF8EF] text-[#37853F]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {rightAction && <div className="shrink-0">{rightAction}</div>}
    </div>
  );
}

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

export function Field({ label, hint, autoGen, children }) {
  const [generating, setGenerating] = useState(false);
  const [lastSource, setLastSource] = useState('');

  const handleGenerate = async () => {
    if (!autoGen || generating) return;
    setGenerating(true);
    try {
      const result = await requestAutoGenerate({
        fieldType: autoGen.fieldType || 'short_description',
        label,
        currentValue: autoGen.currentValue || '',
        context: autoGen.context || '',
      });
      if (result?.text && autoGen.onResult) {
        autoGen.onResult(result.text);
        setLastSource(result.source || 'template');
        window.setTimeout(() => setLastSource(''), 2800);
      }
    } catch {
      // Abaikan jika gagal sesaat
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
          {label}
        </label>
        {autoGen && (
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerate}
            title={`Auto generate ${label}`}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition-all cursor-pointer disabled:opacity-60 ${
              lastSource === 'gemini'
                ? 'border-[#37853F] bg-[#EEF8EF] text-[#25612B]'
                : 'border-[#D0B566]/65 bg-[#FBF7EC] text-[#8E732B] hover:border-[#37853F] hover:bg-[#EEF8EF] hover:text-[#25612B]'
            }`}
          >
            {generating ? (
              <Loader2 size={11} className="animate-spin text-[#37853F]" />
            ) : (
              <Sparkles
                size={11}
                className={
                  lastSource === 'gemini' ? 'text-[#37853F]' : 'text-[#B39644]'
                }
              />
            )}
            <span>
              {generating
                ? '...'
                : lastSource === 'gemini'
                  ? 'Gemini OK'
                  : lastSource === 'template'
                    ? 'Template'
                    : 'Auto'}
            </span>
          </button>
        )}
      </div>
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

const ADD_NEW_VALUE = '__ADD_NEW_CATEGORY__';

export function CategorySelect({ value, options = [], onChange, onAddCategory }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');

  const handleSelectChange = (event) => {
    const nextVal = event.target.value;
    if (nextVal === ADD_NEW_VALUE) {
      setIsAdding(true);
      return;
    }
    onChange(nextVal);
  };

  const handleConfirmAdd = () => {
    const cleaned = newName.trim();
    if (!cleaned) return;
    if (onAddCategory) onAddCategory(cleaned);
    onChange(cleaned);
    setNewName('');
    setIsAdding(false);
  };

  const mergedOptions =
    options.includes(value) || !value ? options : [...options, value];

  return (
    <div className="space-y-2">
      <select
        value={isAdding ? ADD_NEW_VALUE : value}
        onChange={handleSelectChange}
        className="w-full rounded-xl border border-[#D5EBD7] bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#37853F] focus:outline-none"
      >
        {mergedOptions.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
        <option value={ADD_NEW_VALUE}>+ Tambah kategori baru...</option>
      </select>

      {isAdding && (
        <div className="flex items-center gap-2">
          <input
            type="text"
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleConfirmAdd();
              }
              if (e.key === 'Escape') {
                setIsAdding(false);
                setNewName('');
              }
            }}
            placeholder="Ketik nama kategori baru..."
            className="min-w-0 flex-1 rounded-xl border border-[#37853F] bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleConfirmAdd}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-gradient-to-r from-[#37853F] to-[#4FC359] px-3 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus size={13} />
            Tambah
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAdding(false);
              setNewName('');
            }}
            className="shrink-0 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
        </div>
      )}
    </div>
  );
}
