import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  buildWhatsAppLink,
  DEFAULT_SITE_CONTENT,
} from '@/data/defaultContent';
import {
  deleteSiteSection,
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

    setContent((prev) => ({
      ...prev,
      [sectionKey]: nextData,
    }));
  }, []);

  const resetSection = useCallback(async (sectionKey) => {
    if (isSupabaseConfigured) {
      await deleteSiteSection(sectionKey);
    } else {
      const currentOverrides = readLocalOverrides();
      delete currentOverrides[sectionKey];
      writeLocalOverrides(currentOverrides);
    }

    setContent((prev) => ({
      ...prev,
      [sectionKey]: DEFAULT_SITE_CONTENT[sectionKey],
    }));
  }, []);

  const uploadImage = useCallback(async (file, folder = 'general') => {
    if (isSupabaseConfigured) {
      return uploadMediaToSupabase(file, folder);
    }
    return fileToCompressedDataUrl(file);
  }, []);

  const getWhatsAppUrl = useCallback(
    (program) =>
      buildWhatsAppLink(content.contact?.info?.whatsappNumber, program),
    [content.contact?.info?.whatsappNumber]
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
