import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

const TABLE_NAME = 'site_content';
const MEDIA_BUCKET = 'saqu-media';

export async function fetchAllSiteContent() {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('key, data');

  if (error) {
    throw error;
  }

  const mapped = {};
  for (const row of data || []) {
    mapped[row.key] = row.data;
  }
  return mapped;
}

export async function upsertSiteSection(sectionKey, sectionData) {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi.');
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error(
      'Sesi login admin tidak aktif. Silakan klik Keluar lalu login ulang.'
    );
  }

  const { error } = await supabase.from(TABLE_NAME).upsert(
    {
      key: sectionKey,
      data: sectionData,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'key' }
  );

  if (error) {
    throw error;
  }
}

export async function deleteSiteSection(sectionKey) {
  if (!supabase) return;

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error(
      'Sesi login admin tidak aktif. Silakan klik Keluar lalu login ulang.'
    );
  }

  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('key', sectionKey);

  if (error) {
    throw error;
  }
}

export async function uploadMediaToSupabase(file, folder = 'uploads') {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi.');
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `${folder}/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      contentType: file.type || undefined,
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

const PUBLIC_MEDIA_MARKER = `/storage/v1/object/public/${MEDIA_BUCKET}/`;

export function extractSaquMediaPath(url) {
  if (typeof url !== 'string' || !url.includes(PUBLIC_MEDIA_MARKER)) {
    return null;
  }
  const idx = url.indexOf(PUBLIC_MEDIA_MARKER);
  if (idx === -1) return null;
  const rawPath = url
    .slice(idx + PUBLIC_MEDIA_MARKER.length)
    .split('?')[0]
    .split('#')[0]
    .trim();
  if (!rawPath) return null;
  try {
    return decodeURIComponent(rawPath);
  } catch {
    return rawPath;
  }
}

export function collectSaquMediaPaths(value, acc = new Set()) {
  if (!value) return acc;
  if (typeof value === 'string') {
    const path = extractSaquMediaPath(value);
    if (path) acc.add(path);
    return acc;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectSaquMediaPaths(item, acc);
    }
    return acc;
  }
  if (typeof value === 'object') {
    for (const val of Object.values(value)) {
      collectSaquMediaPaths(val, acc);
    }
  }
  return acc;
}

export async function deleteMediaFilesFromSupabase(paths = []) {
  if (!supabase) return { deletedCount: 0, deletedPaths: [] };

  const uniquePaths = Array.from(
    new Set(paths.map((p) => String(p || '').trim()).filter(Boolean))
  );
  if (!uniquePaths.length) return { deletedCount: 0, deletedPaths: [] };

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return { deletedCount: 0, deletedPaths: [] };

  const deletedPaths = [];
  for (let i = 0; i < uniquePaths.length; i += 100) {
    const chunk = uniquePaths.slice(i, i + 100);
    const { data, error } = await supabase.storage
      .from(MEDIA_BUCKET)
      .remove(chunk);
    if (error) {
      throw error;
    }
    if (Array.isArray(data)) {
      data.forEach((entry) => {
        if (entry?.name) deletedPaths.push(entry.name);
      });
    } else {
      deletedPaths.push(...chunk);
    }
  }

  return {
    deletedCount: deletedPaths.length,
    deletedPaths,
  };
}

async function listFolderRecursive(prefix = '') {
  if (!supabase) return [];
  const results = [];
  let offset = 0;
  const limit = 100;

  while (true) {
    const { data, error } = await supabase.storage
      .from(MEDIA_BUCKET)
      .list(prefix, { limit, offset, sortBy: { column: 'name', order: 'asc' } });

    if (error) throw error;
    if (!data || !data.length) break;

    for (const item of data) {
      if (!item?.name || item.name === '.emptyFolderPlaceholder') continue;
      const fullPath = prefix ? `${prefix}/${item.name}` : item.name;
      // Di Supabase Storage, folder memiliki id === null
      if (item.id === null) {
        const nested = await listFolderRecursive(fullPath);
        results.push(...nested);
      } else {
        results.push({
          path: fullPath,
          name: item.name,
          size: Number(item.metadata?.size || 0),
          updatedAt: item.updated_at || item.created_at || '',
        });
      }
    }

    if (data.length < limit) break;
    offset += limit;
  }

  return results;
}

export async function cleanupUnusedSaquMedia(extraActiveContent = null) {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi.');
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) {
    throw new Error(
      'Sesi login admin tidak aktif. Silakan klik Keluar lalu login ulang.'
    );
  }

  const remoteContent = await fetchAllSiteContent();
  const activePaths = new Set();
  collectSaquMediaPaths(remoteContent, activePaths);
  if (extraActiveContent) {
    collectSaquMediaPaths(extraActiveContent, activePaths);
  }

  const allFiles = await listFolderRecursive('');
  const unusedFiles = allFiles.filter((file) => !activePaths.has(file.path));

  if (!unusedFiles.length) {
    return {
      totalScanned: allFiles.length,
      deletedCount: 0,
      totalBytesFreed: 0,
    };
  }

  const totalBytesFreed = unusedFiles.reduce((sum, f) => sum + f.size, 0);
  const { deletedCount } = await deleteMediaFilesFromSupabase(
    unusedFiles.map((f) => f.path)
  );

  return {
    totalScanned: allFiles.length,
    deletedCount,
    totalBytesFreed,
  };
}
