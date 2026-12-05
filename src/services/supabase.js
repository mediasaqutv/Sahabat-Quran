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
