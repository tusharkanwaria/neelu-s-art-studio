-- Run once in Supabase → SQL Editor.
-- Security model: the browser is untrusted. Every rule is enforced HERE, on the server.
-- Visitors can only READ artworks. Only the one user listed in private.admins can change anything.

-- ---------- Admin allow-list (not reachable through the public API) ----------
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- SECURITY DEFINER so policies can check the list without exposing it.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from private.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------- Artworks ----------
create table if not exists public.artworks (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Untitled' check (char_length(title) between 1 and 120),
  medium text not null default '' check (char_length(medium) <= 60),
  size text not null default '' check (char_length(size) <= 40),
  price integer check (price is null or price between 0 and 100000000),
  status text not null default 'available' check (status in ('available', 'sold')),
  -- Photos may only come from this project's own bucket (blocks javascript:/external URLs).
  image_url text not null check (image_url ~ '^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/artworks/[A-Za-z0-9._-]+$'),
  image_path text check (image_path ~ '^[A-Za-z0-9._-]+$'),
  created_at timestamptz not null default now()
);

alter table public.artworks enable row level security;
alter table public.artworks force row level security;

-- Least privilege at the grant level too.
revoke all on public.artworks from anon, authenticated;
grant select on public.artworks to anon, authenticated;
grant insert, update, delete on public.artworks to authenticated;

drop policy if exists "Anyone can view artworks" on public.artworks;
drop policy if exists "Artist can add artworks" on public.artworks;
drop policy if exists "Artist can edit artworks" on public.artworks;
drop policy if exists "Artist can delete artworks" on public.artworks;

create policy "Anyone can view artworks" on public.artworks
  for select using (true);
create policy "Only admin can add" on public.artworks
  for insert to authenticated with check ((select public.is_admin()));
create policy "Only admin can edit" on public.artworks
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Only admin can delete" on public.artworks
  for delete to authenticated using ((select public.is_admin()));

-- ---------- Photo bucket: public read, 5 MB max, images only ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('artworks', 'artworks', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Artist can upload photos" on storage.objects;
drop policy if exists "Artist can delete photos" on storage.objects;

create policy "Only admin can upload photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'artworks' and (select public.is_admin()));
create policy "Only admin can delete photos" on storage.objects
  for delete to authenticated using (bucket_id = 'artworks' and (select public.is_admin()));
-- (No update policy: existing photos can't be overwritten, only deleted and re-uploaded.)

-- ---------- LAST STEP: make your mother the only admin ----------
-- After creating her user in Authentication → Users, run this with her email:
-- insert into private.admins (user_id)
--   select id from auth.users where email = 'her-email@example.com';
