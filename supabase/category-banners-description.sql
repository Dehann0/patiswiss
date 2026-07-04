-- category_banners tablosuna aciklama sutunu ekle (Supabase SQL Editor'de calistir)

alter table public.category_banners
  add column if not exists description text not null default '';
