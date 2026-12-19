-- Run once in Supabase → SQL Editor (safe to re-run).
-- Security model: the browser is untrusted. Every rule is enforced HERE, on the server.
-- Visitors can read artworks and place an order request (rate-limited).
-- Only the one user listed in private.admins can change anything or see orders.

-- =====================================================================
-- Admin allow-list (not reachable through the public API)
-- =====================================================================
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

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

-- =====================================================================
-- Artworks
-- =====================================================================
create table if not exists public.artworks (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Untitled' check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  medium text not null default '' check (char_length(medium) <= 60),
  size text not null default '' check (char_length(size) <= 40),
  price integer check (price is null or price between 1 and 100000000),
  status text not null default 'available' check (status in ('available', 'reserved', 'sold')),
  -- Photos may only come from this project's own bucket (blocks javascript:/external URLs).
  image_url text not null check (image_url ~ '^https?://[A-Za-z0-9.:-]+/storage/v1/object/public/artworks/[A-Za-z0-9._-]+$'),
  image_path text check (image_path ~ '^[A-Za-z0-9._-]+$'),
  created_at timestamptz not null default now()
);

-- Prices must be positive (re-applied so older installs get the stricter rule)
alter table public.artworks drop constraint if exists artworks_price_check;
alter table public.artworks add constraint artworks_price_check check (price is null or price between 1 and 100000000);

-- Extra catalogue details (safe on re-run)
alter table public.artworks add column if not exists year integer check (year is null or year between 1950 and 2100);
alter table public.artworks add column if not exists height_cm numeric(6,1) check (height_cm is null or height_cm between 1 and 1000);
alter table public.artworks add column if not exists width_cm numeric(6,1) check (width_cm is null or width_cm between 1 and 1000);
alter table public.artworks add column if not exists image_w integer check (image_w is null or image_w between 1 and 10000);
alter table public.artworks add column if not exists image_h integer check (image_h is null or image_h between 1 and 10000);
-- A smaller copy of the photo for phones and thumbnails (same bucket rule as image_url).
alter table public.artworks add column if not exists image_sm_url text check (image_sm_url is null or image_sm_url ~ '^https?://[A-Za-z0-9.:-]+/storage/v1/object/public/artworks/[A-Za-z0-9._-]+$');
alter table public.artworks add column if not exists framing text not null default '' check (char_length(framing) <= 60);

alter table public.artworks enable row level security;

revoke all on public.artworks from anon, authenticated;
grant select on public.artworks to anon, authenticated;
grant insert, update, delete on public.artworks to authenticated;

drop policy if exists "Anyone can view artworks" on public.artworks;
drop policy if exists "Only admin can add" on public.artworks;
drop policy if exists "Only admin can edit" on public.artworks;
drop policy if exists "Only admin can delete" on public.artworks;

create policy "Anyone can view artworks" on public.artworks
  for select using (true);
create policy "Only admin can add" on public.artworks
  for insert to authenticated with check ((select public.is_admin()));
create policy "Only admin can edit" on public.artworks
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Only admin can delete" on public.artworks
  for delete to authenticated using ((select public.is_admin()));

-- =====================================================================
-- Orders (buyers can only create them through place_order; only admin can read)
-- =====================================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  artwork_id uuid references public.artworks (id) on delete set null,
  artwork_title text not null,
  amount integer,
  buyer_name text not null check (char_length(buyer_name) between 2 and 80),
  buyer_phone text not null check (buyer_phone ~ '^\+?[0-9 ()-]{8,20}$'),
  buyer_email text not null default '' check (buyer_email = '' or buyer_email ~ '^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,}$'),
  address text not null default '' check (char_length(address) <= 500),
  message text not null default '' check (char_length(message) <= 1000),
  status text not null default 'new' check (status in ('new', 'paid', 'shipped', 'cancelled')),
  phone_key text,
  client_ip text,
  created_at timestamptz not null default now()
);
create index if not exists orders_created_at_idx on public.orders (created_at desc);
alter table public.orders add column if not exists phone_key text;
alter table public.orders add column if not exists client_ip text;
create index if not exists orders_phone_idx on public.orders (phone_key, created_at desc);
create index if not exists orders_ip_idx on public.orders (client_ip, created_at desc);

alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant select, update, delete on public.orders to authenticated;

drop policy if exists "Only admin can read orders" on public.orders;
drop policy if exists "Only admin can update orders" on public.orders;
drop policy if exists "Only admin can delete orders" on public.orders;
create policy "Only admin can read orders" on public.orders
  for select to authenticated using ((select public.is_admin()));
create policy "Only admin can update orders" on public.orders
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Only admin can delete orders" on public.orders
  for delete to authenticated using ((select public.is_admin()));

-- Buyers place orders only through this function. Price/title are taken from the
-- database (never from the browser), and it is rate-limited against spam.
create or replace function public.place_order(
  p_artwork_id uuid,
  p_name text,
  p_phone text,
  p_email text default '',
  p_address text default '',
  p_message text default ''
)
returns table (order_id uuid, amount integer, artwork_title text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  art public.artworks%rowtype;
  clean_phone text := btrim(coalesce(p_phone, ''));
  -- Same number written differently (+91 98765…, 098765…, 98765…) counts as one buyer.
  v_phone text := right(regexp_replace(clean_phone, '\D', '', 'g'), 10);
  -- Visitor's IP as reported by Supabase's API gateway (empty when unavailable).
  v_ip text := btrim(split_part(coalesce(nullif(current_setting('request.headers', true), '')::json->>'x-forwarded-for', ''), ',', 1));
  new_id uuid;
begin
  select * into art from public.artworks a where a.id = p_artwork_id;
  if not found or art.status <> 'available' then
    raise exception 'This artwork is no longer available.' using errcode = 'P0001';
  end if;

  if (select count(*) from public.orders o
      where o.phone_key = v_phone and o.created_at > now() - interval '1 day') >= 3 then
    raise exception 'You have already sent a few requests today. Please wait, the artist will contact you.' using errcode = 'P0001';
  end if;
  if v_ip <> '' and (select count(*) from public.orders o
      where o.client_ip = v_ip and o.created_at > now() - interval '1 day') >= 5 then
    raise exception 'You have already sent a few requests today. Please wait, the artist will contact you.' using errcode = 'P0001';
  end if;
  -- Last-resort brake against a flood from many addresses.
  if (select count(*) from public.orders o where o.created_at > now() - interval '1 hour') >= 100 then
    raise exception 'Too many requests right now. Please try again later.' using errcode = 'P0001';
  end if;

  insert into public.orders (artwork_id, artwork_title, amount, buyer_name, buyer_phone, phone_key, client_ip, buyer_email, address, message)
  values (art.id, art.title, art.price, btrim(p_name), clean_phone, v_phone, nullif(v_ip, ''),
          lower(btrim(coalesce(p_email, ''))), btrim(coalesce(p_address, '')), btrim(coalesce(p_message, '')))
  returning id into new_id;

  return query select new_id, art.price, art.title;
end;
$$;
revoke all on function public.place_order(uuid, text, text, text, text, text) from public;
grant execute on function public.place_order(uuid, text, text, text, text, text) to anon, authenticated;

-- When an order is marked paid, the artwork is marked sold automatically.
create or replace function public.order_paid_marks_sold()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.artwork_id is not null then
    if new.status = 'paid' and old.status is distinct from 'paid' then
      update public.artworks set status = 'sold' where id = new.artwork_id;
    elsif new.status = 'cancelled' and old.status in ('paid', 'shipped') then
      -- A paid order was cancelled: put the work back on sale.
      update public.artworks set status = 'available' where id = new.artwork_id and status = 'sold';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists order_paid_marks_sold on public.orders;
create trigger order_paid_marks_sold after update of status on public.orders
  for each row execute function public.order_paid_marks_sold();

-- =====================================================================
-- Instagram connection (only the server function can read this; the token never reaches a browser)
-- =====================================================================
create table if not exists public.instagram_account (
  id integer primary key default 1 check (id = 1),
  ig_user_id text,
  username text,
  access_token text not null,
  token_refreshed_at timestamptz not null default now(),
  expires_at timestamptz,
  feed jsonb,
  feed_cached_at timestamptz
);
alter table public.instagram_account enable row level security;
revoke all on public.instagram_account from anon, authenticated;
grant all on public.instagram_account to service_role;
-- (No policies: visitors and even the artist's login cannot read the token.)

alter table public.artworks add column if not exists instagram_url text
  check (instagram_url is null or instagram_url ~ '^https://(www\.)?instagram\.com/[A-Za-z0-9_/.-]+$');

-- =====================================================================
-- Photo bucket: public read, 5 MB max, images only, admin-only writes
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('artworks', 'artworks', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Only admin can upload photos" on storage.objects;
drop policy if exists "Only admin can delete photos" on storage.objects;
create policy "Only admin can upload photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'artworks' and (select public.is_admin()));
create policy "Only admin can delete photos" on storage.objects
  for delete to authenticated using (bucket_id = 'artworks' and (select public.is_admin()));
-- (No update policy: existing photos can't be overwritten.)

-- =====================================================================
-- LAST STEP: make your mother the only admin (use her email)
-- =====================================================================
-- insert into private.admins (user_id)
--   select id from auth.users where email = 'her-email@example.com';
