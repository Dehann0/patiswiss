-- Kategori afis tablosu + storage (Supabase SQL Editor'de calistir)

create table if not exists public.category_banners (
  id uuid primary key default gen_random_uuid(),
  category_name text not null unique,
  image_url text not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.category_banners enable row level security;

drop policy if exists "Public read category banners" on public.category_banners;
create policy "Public read category banners"
  on public.category_banners for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated manage category banners" on public.category_banners;
create policy "Authenticated manage category banners"
  on public.category_banners for all
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'category-banners',
  'category-banners',
  true,
  10485760,
  array['image/webp', 'image/jpeg', 'image/png', 'image/jpg']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 10485760;

drop policy if exists "Public read category banner images" on storage.objects;
create policy "Public read category banner images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'category-banners');

drop policy if exists "Authenticated upload category banner images" on storage.objects;
create policy "Authenticated upload category banner images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'category-banners' and auth.uid() is not null);

drop policy if exists "Authenticated update category banner images" on storage.objects;
create policy "Authenticated update category banner images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'category-banners' and auth.uid() is not null);

drop policy if exists "Authenticated delete category banner images" on storage.objects;
create policy "Authenticated delete category banner images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'category-banners' and auth.uid() is not null);
