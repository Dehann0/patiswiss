-- HIZLI RLS DUZELTMESI (Supabase SQL Editor'de calistir)
-- Fotograf yukleme: "new row violates row-level security policy" hatasini cozer.

-- 1) Bucket olustur / public yap
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png', 'image/jpg']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png', 'image/jpg'];

-- 2) Products tablosu RLS
alter table public.products enable row level security;

drop policy if exists "Public read active products" on public.products;
create policy "Public read active products"
  on public.products for select
  to anon, authenticated
  using (status = true);

drop policy if exists "Authenticated insert products" on public.products;
create policy "Authenticated insert products"
  on public.products for insert
  to authenticated
  with check (auth.uid() is not null);

drop policy if exists "Authenticated update products" on public.products;
create policy "Authenticated update products"
  on public.products for update
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

drop policy if exists "Authenticated delete products" on public.products;
create policy "Authenticated delete products"
  on public.products for delete
  to authenticated
  using (auth.uid() is not null);

drop policy if exists "Authenticated read all products" on public.products;
create policy "Authenticated read all products"
  on public.products for select
  to authenticated
  using (auth.uid() is not null);

-- 3) Storage RLS (product-images bucket)
drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Authenticated upload product images" on storage.objects;
create policy "Authenticated upload product images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and auth.uid() is not null
  );

drop policy if exists "Authenticated update product images" on storage.objects;
create policy "Authenticated update product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and auth.uid() is not null)
  with check (bucket_id = 'product-images' and auth.uid() is not null);

drop policy if exists "Authenticated delete product images" on storage.objects;
create policy "Authenticated delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and auth.uid() is not null);

-- 4) Site license kill-switch (musteri menusu icin public okuma)
create table if not exists public.site_license (
  id smallint primary key default 1 check (id = 1),
  is_active boolean not null default true,
  warning_message text not null default 'Dijital menu hizmetimiz gecici olarak devre disi birakilmistir.',
  updated_at timestamptz not null default now()
);

insert into public.site_license (id, is_active, warning_message)
values (
  1,
  true,
  'Dijital menu hizmetimiz gecici olarak devre disi birakilmistir.'
)
on conflict (id) do nothing;

grant usage on schema public to anon, authenticated;
grant select on public.site_license to anon, authenticated;

alter table public.site_license enable row level security;

drop policy if exists "Public read site license" on public.site_license;
create policy "Public read site license"
  on public.site_license
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated update site license" on public.site_license;
create policy "Authenticated update site license"
  on public.site_license
  for update
  to authenticated
  using (true)
  with check (true);
