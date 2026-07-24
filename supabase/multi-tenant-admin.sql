-- Multi-tenant admin foundation (additive only)
-- Mevcut products / category_banners / site_license RLS politikalarina DOKUNMAZ.
-- Supabase SQL Editor'de bir kez calistirin.

-- 1) Businesses
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists businesses_slug_idx on public.businesses (slug);

-- 2) Admin <-> business membership
create table if not exists public.admin_businesses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  role text not null default 'admin',
  created_at timestamptz not null default now(),
  unique (user_id, business_id)
);

create index if not exists admin_businesses_user_idx on public.admin_businesses (user_id);
create index if not exists admin_businesses_business_idx on public.admin_businesses (business_id);

-- 3) Restaurant settings (logo / video / contact)
create table if not exists public.restaurant_settings (
  business_id uuid primary key references public.businesses (id) on delete cascade,
  logo_url text not null default '',
  video_url text not null default '',
  phone text not null default '',
  address text not null default '',
  description text not null default '',
  updated_at timestamptz not null default now()
);

-- 4) Add business_id to existing tables (nullable for backward compatibility)
alter table public.products
  add column if not exists business_id uuid references public.businesses (id) on delete cascade;

alter table public.category_banners
  add column if not exists business_id uuid references public.businesses (id) on delete cascade;

create index if not exists products_business_id_idx on public.products (business_id);
create index if not exists category_banners_business_id_idx on public.category_banners (business_id);

-- Unique category name per business (drop global unique if present)
do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conname = 'category_banners_category_name_key'
  ) then
    alter table public.category_banners drop constraint category_banners_category_name_key;
  end if;
end $$;

create unique index if not exists category_banners_business_category_uidx
  on public.category_banners (business_id, category_name);

-- 5) Seed Patiswiss
insert into public.businesses (id, name, slug, is_active)
values (
  '00000000-0000-4000-8000-000000000001',
  'Patiswiss',
  'patiswiss',
  true
)
on conflict (slug) do update
set name = excluded.name,
    is_active = true,
    updated_at = now();

insert into public.restaurant_settings (
  business_id,
  logo_url,
  video_url,
  phone,
  address,
  description
)
values (
  '00000000-0000-4000-8000-000000000001',
  '/images/logo.png',
  '/videos/patiwissgiri%C5%9F.mp4',
  '0432 222 22 02',
  'Cevdet Paşa Mahallesi iki Nisan Caddesi Gümüşyaka Konakları Altı 31/A, 65100 İpekyolu/Van',
  'Van İkinisan Caddesi''nin kalbinde konumlanan Patiswiss dijital menü.'
)
on conflict (business_id) do nothing;

-- Backfill existing rows to Patiswiss
update public.products
set business_id = '00000000-0000-4000-8000-000000000001'
where business_id is null;

update public.category_banners
set business_id = '00000000-0000-4000-8000-000000000001'
where business_id is null;

-- 6) restaurant-assets storage bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'restaurant-assets',
  'restaurant-assets',
  true,
  52428800,
  array[
    'image/webp',
    'image/jpeg',
    'image/png',
    'image/jpg',
    'video/mp4',
    'video/webm'
  ]
)
on conflict (id) do update set
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = array[
    'image/webp',
    'image/jpeg',
    'image/png',
    'image/jpg',
    'video/mp4',
    'video/webm'
  ];

-- 7) NEW table RLS only (existing product/banner policies untouched)
alter table public.businesses enable row level security;
alter table public.admin_businesses enable row level security;
alter table public.restaurant_settings enable row level security;

drop policy if exists "Authenticated read businesses" on public.businesses;
create policy "Authenticated read businesses"
  on public.businesses for select
  to authenticated
  using (true);

drop policy if exists "Authenticated read own admin businesses" on public.admin_businesses;
create policy "Authenticated read own admin businesses"
  on public.admin_businesses for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Authenticated read restaurant settings" on public.restaurant_settings;
create policy "Authenticated read restaurant settings"
  on public.restaurant_settings for select
  to authenticated
  using (true);

drop policy if exists "Authenticated upsert restaurant settings" on public.restaurant_settings;
create policy "Authenticated upsert restaurant settings"
  on public.restaurant_settings for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated update restaurant settings" on public.restaurant_settings;
create policy "Authenticated update restaurant settings"
  on public.restaurant_settings for update
  to authenticated
  using (true)
  with check (true);

-- Public read for future slug menus (additive; does not change products RLS)
drop policy if exists "Public read restaurant settings" on public.restaurant_settings;
create policy "Public read restaurant settings"
  on public.restaurant_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read active businesses" on public.businesses;
create policy "Public read active businesses"
  on public.businesses for select
  to anon, authenticated
  using (is_active = true);

-- Storage policies for restaurant-assets (new bucket only)
drop policy if exists "Public read restaurant assets" on storage.objects;
create policy "Public read restaurant assets"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'restaurant-assets');

drop policy if exists "Authenticated upload restaurant assets" on storage.objects;
create policy "Authenticated upload restaurant assets"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'restaurant-assets' and auth.uid() is not null);

drop policy if exists "Authenticated update restaurant assets" on storage.objects;
create policy "Authenticated update restaurant assets"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'restaurant-assets' and auth.uid() is not null)
  with check (bucket_id = 'restaurant-assets' and auth.uid() is not null);

drop policy if exists "Authenticated delete restaurant assets" on storage.objects;
create policy "Authenticated delete restaurant assets"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'restaurant-assets' and auth.uid() is not null);

-- NOTE: Admin kullaniciyi dukana baglamak icin (ornek):
-- insert into public.admin_businesses (user_id, business_id)
-- values ('YOUR_AUTH_USER_UUID', '00000000-0000-4000-8000-000000000001')
-- on conflict (user_id, business_id) do nothing;
