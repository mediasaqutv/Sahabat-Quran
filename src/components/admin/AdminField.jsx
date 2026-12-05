import { useRef, useState } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useSiteContent } from '@/context/ContentContext';
import { requestAutoGenerate } from '@/services/aiGenerate';
import {
  formatFileSize,
  isSupportedImageFile,
  optimizeImageFile,
} from '@/utils/imageOptimizer';
import {
  getCloudImageFallbackUrl,
  isGoogleDriveImageUrl,
  isOneDriveImageUrl,
  normalizeImageUrl,
} from '@/utils/imageUrl';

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
  const dragDepthRef = useRef(0);
  const { uploadImage, deleteImageIfUnused } = useSiteContent();
  const [uploadStage, setUploadStage] = useState(''); // '' | 'converting' | 'uploading'
  const [isDragging, setIsDragging] = useState(false);
  const [convertInfo, setConvertInfo] = useState(null);
  const [previewError, setPreviewError] = useState(false);
  const [error, setError] = useState('');

  const uploading = Boolean(uploadStage);
  const displaySrc = normalizeImageUrl(value);
  const isDriveUrl = isGoogleDriveImageUrl(value);
  const isOneDriveUrl = isOneDriveImageUrl(value);

  const processFile = async (file) => {
    if (!file) return;
    if (!isSupportedImageFile(file)) {
      setError(
        'Format file harus berupa gambar (JPG, PNG, WebP, BMP, atau HEIC iPhone).'
      );
      return;
    }

    const previousUrl = value;
    setUploadStage('converting');
    setError('');
    setConvertInfo(null);
    try {
      const optimized = await optimizeImageFile(file, {
        maxSizeMB: 1,
        maxDimension: 1920,
        preferWebp: true,
      });

      setUploadStage('uploading');
      const url = await uploadImage(optimized.file, folder);
      onChange(url);
      if (previousUrl && previousUrl !== url) {
        deleteImageIfUnused(previousUrl);
      }
      setConvertInfo({
        format: optimized.format,
        convertedFromHeic: optimized.convertedFromHeic,
        originalSize: optimized.originalSize,
        optimizedSize: optimized.optimizedSize,
      });
    } catch (err) {
      setError(err?.message || 'Gagal mengonversi atau mengunggah gambar.');
    } finally {
      setUploadStage('');
    }
  };

  const handleFileInput = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    await processFile(file);
  };

  const isFileDrag = (event) =>
    Array.from(event.dataTransfer?.types || []).includes('Files');

  const handleDragEnter = (event) => {
    if (!isFileDrag(event)) return;
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (event) => {
    if (!isFileDrag(event)) return;
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    if (!isFileDrag(event)) return;
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = async (event) => {
    if (!isFileDrag(event)) return;
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);
    if (uploading) return;
    const file = event.dataTransfer?.files?.[0];
    await processFile(file);
  };

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={0}
        onClick={() => !uploading && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative flex flex-wrap items-center gap-3 rounded-xl border-2 border-dashed p-3 transition-all cursor-pointer ${
          isDragging
            ? 'border-[#37853F] bg-[#EEF8EF] ring-2 ring-[#4FC359]/30'
            : 'border-[#C8E4CB] bg-white hover:border-[#4FC359] hover:bg-[#F7FBF7]'
        } ${uploading ? 'pointer-events-none opacity-75' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*,.heic,.heif"
          onChange={handleFileInput}
          className="hidden"
        />

        {displaySrc ? (
          <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-[#D5EBD7] bg-[#EEF8EF]">
            <img
              key={displaySrc}
              src={displaySrc}
              alt={label}
              referrerPolicy="no-referrer"
              onLoad={() => setPreviewError(false)}
              onError={(event) => {
                const img = event.currentTarget;
                const fallback = getCloudImageFallbackUrl(value);
                if (
                  fallback &&
                  img.dataset.cloudFallbackTried !== '1' &&
                  img.src !== fallback
                ) {
                  img.dataset.cloudFallbackTried = '1';
                  img.src = fallback;
                  return;
                }
                setPreviewError(true);
              }}
              className="h-full w-full object-cover"
            />
            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/75">
                <Loader2 size={18} className="animate-spin text-[#37853F]" />
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg border border-[#D5EBD7] bg-[#EEF8EF]/70 text-[#37853F]">
            {uploading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <ImagePlus size={20} />
            )}
          </div>
        )}

        <div className="min-w-[160px] flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EEF8EF] px-2.5 py-1 text-xs font-semibold text-[#25612B]">
              {uploading ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Upload size={13} />
              )}
              {uploadStage === 'converting'
                ? 'Mengonversi & kompres ≤ 1 MB...'
                : uploadStage === 'uploading'
                  ? 'Mengunggah...'
                  : isDragging
                    ? 'Lepas Foto di Sini'
                    : 'Drag & Drop atau Pilih Foto'}
            </span>

            {value && !uploading && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  const previousUrl = value;
                  onChange('');
                  setConvertInfo(null);
                  setError('');
                  deleteImageIfUnused(previousUrl);
                }}
                title="Hapus gambar yang terunggah"
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 transition-colors hover:bg-red-600 hover:text-white cursor-pointer"
              >
                <Trash2 size={12} />
                Hapus Foto
              </button>
            )}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {isDragging
              ? 'Lepaskan file gambar untuk langsung dikonversi ke WebP ≤ 1 MB.'
              : 'Auto convert WebP & kompres ≤ 1 MB (mendukung JPG, PNG, WebP, HEIC iPhone).'}
          </p>
        </div>
      </div>

      {convertInfo && (
        <p className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5EBD7] bg-[#EEF8EF] px-2.5 py-1 text-[11px] font-semibold text-[#25612B]">
          <CheckCircle2 size={12} className="shrink-0 text-[#37853F]" />
          <span>
            {convertInfo.convertedFromHeic
              ? `HEIC → ${convertInfo.format}`
              : `Auto ${convertInfo.format}`}{' '}
            • {formatFileSize(convertInfo.originalSize)} →{' '}
            {formatFileSize(convertInfo.optimizedSize)}
          </span>
        </p>
      )}

      <TextInput
        type="text"
        value={value || ''}
        onChange={(e) => {
          const raw = e.target.value;
          const normalized =
            isGoogleDriveImageUrl(raw) || isOneDriveImageUrl(raw)
              ? normalizeImageUrl(raw)
              : raw;
          onChange(normalized);
          setConvertInfo(null);
          setPreviewError(false);
        }}
        placeholder="Atau tempel URL gambar / link Google Drive / OneDrive..."
        className="py-1.5 text-xs"
      />
      {isDriveUrl && !previewError && (
        <p className="text-[11px] font-medium text-[#25612B]">
          Link Google Drive otomatis dikonversi. Pastikan akses file diatur ke{' '}
          <strong>&ldquo;Siapa saja yang memiliki link&rdquo;</strong>.
        </p>
      )}
      {isOneDriveUrl && !previewError && (
        <p className="text-[11px] font-medium text-[#25612B]">
          Link OneDrive Personal otomatis dikonversi. Pastikan izin file publik
          (<strong>Anyone with the link</strong>) atau gunakan link Embed.
        </p>
      )}
      {previewError && value && (
        <p className="text-[11px] font-medium text-amber-700">
          Preview foto belum bisa dimuat.{' '}
          {isDriveUrl
            ? 'Pastikan file di Google Drive sudah diatur ke "Siapa saja yang memiliki link" (Viewer).'
            : isOneDriveUrl
              ? 'Pastikan file berasal dari OneDrive Personal (bukan SharePoint/kantor) dan aksesnya publik, atau gunakan menu Embed di OneDrive.'
              : 'Periksa kembali apakah URL gambar valid dan dapat diakses publik.'}
        </p>
      )}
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
