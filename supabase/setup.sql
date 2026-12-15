-- Run once in Supabase → SQL Editor.
create table if not exists public.artworks (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Untitled',
  medium text not null default '',
  size text not null default '',
  price integer,
  status text not null default 'available' check (status in ('available', 'sold')),
  image_url text not null,
  image_path text,
  created_at timestamptz not null default now()
);

alter table public.artworks enable row level security;

create policy "Anyone can view artworks" on public.artworks
  for select using (true);
create policy "Artist can add artworks" on public.artworks
  for insert to authenticated with check (true);
create policy "Artist can edit artworks" on public.artworks
  for update to authenticated using (true);
create policy "Artist can delete artworks" on public.artworks
  for delete to authenticated using (true);

-- Public photo bucket
insert into storage.buckets (id, name, public)
values ('artworks', 'artworks', true)
on conflict (id) do nothing;

create policy "Artist can upload photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'artworks');
create policy "Artist can delete photos" on storage.objects
  for delete to authenticated using (bucket_id = 'artworks');
