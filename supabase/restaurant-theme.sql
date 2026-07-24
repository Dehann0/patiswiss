-- Additive theme columns for multi-slug menus
-- Mevcut RLS / products politikalarina dokunmaz.

alter table public.restaurant_settings
  add column if not exists primary_color text not null default '#4c7a70';

alter table public.restaurant_settings
  add column if not exists secondary_color text not null default '#8fd0c2';

alter table public.restaurant_settings
  add column if not exists maps_url text not null default '';

alter table public.restaurant_settings
  add column if not exists instagram_url text not null default '';

alter table public.restaurant_settings
  add column if not exists is_active boolean not null default true;

update public.restaurant_settings
set
  primary_color = coalesce(nullif(primary_color, ''), '#4c7a70'),
  secondary_color = coalesce(nullif(secondary_color, ''), '#8fd0c2'),
  is_active = coalesce(is_active, true)
where business_id = '00000000-0000-4000-8000-000000000001';
