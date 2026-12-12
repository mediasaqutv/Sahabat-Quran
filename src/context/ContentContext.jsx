import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  buildWhatsAppLink,
  DEFAULT_SITE_CONTENT,
} from '@/data/defaultContent';
import {
  cleanupUnusedSaquMedia,
  collectSaquMediaPaths,
  deleteMediaFilesFromSupabase,
  deleteSiteSection,
  extractSaquMediaPath,
  fetchAllSiteContent,
  isSupabaseConfigured,
  uploadMediaToSupabase,
  upsertSiteSection,
} from '@/services/supabase';

const LOCAL_STORAGE_KEY = 'saqu_cms_content_v1';

const ContentContext = createContext(null);

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function deepMerge(base, override) {
  if (!isPlainObject(override)) return base;
  const result = { ...base };
  for (const [key, value] of Object.entries(override)) {
    if (value === undefined || value === null) continue;
    if (isPlainObject(base[key]) && isPlainObject(value)) {
      result[key] = deepMerge(base[key], value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

function readLocalOverrides() {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

function writeLocalOverrides(overrides) {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Abaikan jika kuota localStorage penuh
  }
}

function fileToCompressedDataUrl(file, maxWidth = 1400) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(reader.result);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function ContentProvider({ children }) {
  const [content, setContent] = useState(() => {
    if (typeof window === 'undefined') return DEFAULT_SITE_CONTENT;
    const localOverrides = readLocalOverrides();
    return deepMerge(DEFAULT_SITE_CONTENT, localOverrides);
  });

  const [isSyncing, setIsSyncing] = useState(isSupabaseConfigured);
  const [syncError, setSyncError] = useState('');
  const contentRef = useRef(content);

  useEffect(() => {
    contentRef.current = content;
  }, [content]);

  const refreshContent = useCallback(async () => {
    if (!isSupabaseConfigured) {
      const localOverrides = readLocalOverrides();
      setContent(deepMerge(DEFAULT_SITE_CONTENT, localOverrides));
      setIsSyncing(false);
      return;
    }

    setIsSyncing(true);
    setSyncError('');
    try {
      const remote = await fetchAllSiteContent();
      if (remote) {
        setContent(deepMerge(DEFAULT_SITE_CONTENT, remote));
      }
    } catch (error) {
      setSyncError(error?.message || 'Gagal memuat data dari Supabase.');
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  const saveSection = useCallback(async (sectionKey, nextData) => {
    const prevContent = contentRef.current;
    const nextContent = {
      ...prevContent,
      [sectionKey]: nextData,
    };

    if (isSupabaseConfigured) {
      await upsertSiteSection(sectionKey, nextData);
    } else {
      const currentOverrides = readLocalOverrides();
      const updatedOverrides = {
        ...currentOverrides,
        [sectionKey]: nextData,
      };
      writeLocalOverrides(updatedOverrides);
    }

    contentRef.current = nextContent;
    setContent(nextContent);

    // Otomatis hapus file foto lama di Supabase Storage yang sudah tidak dipakai lagi
    let deletedFilesCount = 0;
    if (isSupabaseConfigured) {
      const prevPaths = collectSaquMediaPaths(prevContent);
      const nextPaths = collectSaquMediaPaths(nextContent);
      const removedPaths = Array.from(prevPaths).filter(
        (path) => !nextPaths.has(path)
      );
      if (removedPaths.length > 0) {
        try {
          const res = await deleteMediaFilesFromSupabase(removedPaths);
          deletedFilesCount = res.deletedCount || 0;
        } catch {
          // Jangan menggagalkan proses simpan konten jika cleanup storage gagal sesaat
        }
      }
    }

    return { deletedFilesCount };
  }, []);

  const resetSection = useCallback(async (sectionKey) => {
    const prevContent = contentRef.current;
    const nextContent = {
      ...prevContent,
      [sectionKey]: DEFAULT_SITE_CONTENT[sectionKey],
    };

    if (isSupabaseConfigured) {
      await deleteSiteSection(sectionKey);
    } else {
      const currentOverrides = readLocalOverrides();
      delete currentOverrides[sectionKey];
      writeLocalOverrides(currentOverrides);
    }

    contentRef.current = nextContent;
    setContent(nextContent);

    let deletedFilesCount = 0;
    if (isSupabaseConfigured) {
      const prevPaths = collectSaquMediaPaths(prevContent);
      const nextPaths = collectSaquMediaPaths(nextContent);
      const removedPaths = Array.from(prevPaths).filter(
        (path) => !nextPaths.has(path)
      );
      if (removedPaths.length > 0) {
        try {
          const res = await deleteMediaFilesFromSupabase(removedPaths);
          deletedFilesCount = res.deletedCount || 0;
        } catch {
          // Abaikan jika cleanup gagal sesaat
        }
      }
    }

    return { deletedFilesCount };
  }, []);

  const uploadImage = useCallback(async (file, folder = 'general') => {
    if (isSupabaseConfigured) {
      return uploadMediaToSupabase(file, folder);
    }
    return fileToCompressedDataUrl(file);
  }, []);

  // Hapus langsung dari Supabase Storage jika foto baru saja diunggah di draft (belum dipakai live)
  const deleteImageIfUnused = useCallback(async (url) => {
    if (!isSupabaseConfigured || !url) return { deleted: false };
    const path = extractSaquMediaPath(url);
    if (!path) return { deleted: false };

    const livePaths = collectSaquMediaPaths(contentRef.current);
    if (livePaths.has(path)) {
      return { deleted: false, deferredUntilSave: true };
    }

    try {
      const res = await deleteMediaFilesFromSupabase([path]);
      return { deleted: res.deletedCount > 0 };
    } catch {
      return { deleted: false };
    }
  }, []);

  const cleanupUnusedMedia = useCallback(async () => {
    return cleanupUnusedSaquMedia(contentRef.current);
  }, []);

  const getWhatsAppUrl = useCallback(
    (program, customNumber) => {
      const explicitNumber = String(customNumber || '').trim();
      if (explicitNumber) {
        return buildWhatsAppLink(explicitNumber, program);
      }

      if (program) {
        const needle = String(program).toLowerCase();
        const waPrograms = content.contact?.whatsappCard?.programs || [];
        const matched = waPrograms.find((item) => {
          if (!String(item?.whatsappNumber || '').trim()) return false;
          const lbl = String(item?.label || '').toLowerCase();
          return (
            lbl === needle ||
            lbl.includes(needle) ||
            needle.includes(lbl) ||
            (needle.includes('tahsin') && lbl.includes('tahsin')) ||
            (needle.includes('tahfizh') && lbl.includes('tahfizh')) ||
            (needle.includes('pkbm') && lbl.includes('pkbm'))
          );
        });
        if (matched?.whatsappNumber) {
          return buildWhatsAppLink(matched.whatsappNumber, program);
        }
      }

      return buildWhatsAppLink(content.contact?.info?.whatsappNumber, program);
    },
    [
      content.contact?.info?.whatsappNumber,
      content.contact?.whatsappCard?.programs,
    ]
  );

  return (
    <ContentContext.Provider
      value={{
        content,
        isSyncing,
        syncError,
        isSupabaseConfigured,
        saveSection,
        resetSection,
        refreshContent,
        uploadImage,
        deleteImageIfUnused,
        cleanupUnusedMedia,
        getWhatsAppUrl,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useSiteContent harus digunakan di dalam ContentProvider');
  }
  return ctx;
}
