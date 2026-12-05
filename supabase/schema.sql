-- ============================================================
-- SCHEMA SUPABASE UNTUK DASHBOARD ADMIN SAHABAT QUR'AN (WEB-SAQU)
-- Jalankan script ini di Supabase Dashboard -> SQL Editor -> Run
-- ============================================================

-- 1. Tabel konten website per halaman (key: 'home' | 'programs' | 'gallery' | 'about' | 'contact')
create table if not exists public.site_content (
  key text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Hak akses tabel (wajib di proyek Supabase terbaru agar role anon & authenticated bisa membaca/menulis)
grant usage on schema public to anon, authenticated;
grant select on table public.site_content to anon;
grant select, insert, update, delete on table public.site_content to authenticated;

-- 2. Aktifkan Row Level Security (RLS)
alter table public.site_content enable row level security;

-- Semua pengunjung publik boleh MEMBACA konten website
drop policy if exists "Public can read site_content" on public.site_content;
create policy "Public can read site_content"
  on public.site_content
  for select
  to anon, authenticated
  using (true);

-- Hanya Admin yang sudah login (authenticated) boleh MENAMBAH / MENGUBAH / MENGHAPUS
drop policy if exists "Authenticated admin can insert site_content" on public.site_content;
create policy "Authenticated admin can insert site_content"
  on public.site_content
  for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated admin can update site_content" on public.site_content;
create policy "Authenticated admin can update site_content"
  on public.site_content
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated admin can delete site_content" on public.site_content;
create policy "Authenticated admin can delete site_content"
  on public.site_content
  for delete
  to authenticated
  using (true);

-- 3. Storage bucket publik untuk upload foto Hero & Gallery
insert into storage.buckets (id, name, public)
values ('saqu-media', 'saqu-media', true)
on conflict (id) do nothing;

-- Policy Storage: publik boleh melihat gambar
drop policy if exists "Public can view saqu-media" on storage.objects;
create policy "Public can view saqu-media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'saqu-media');

-- Policy Storage: hanya admin login boleh upload / update / hapus gambar
drop policy if exists "Authenticated admin can upload saqu-media" on storage.objects;
create policy "Authenticated admin can upload saqu-media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'saqu-media');

drop policy if exists "Authenticated admin can update saqu-media" on storage.objects;
create policy "Authenticated admin can update saqu-media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'saqu-media')
  with check (bucket_id = 'saqu-media');

drop policy if exists "Authenticated admin can delete saqu-media" on storage.objects;
create policy "Authenticated admin can delete saqu-media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'saqu-media');
