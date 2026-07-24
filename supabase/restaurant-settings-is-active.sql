-- Per-tenant license switch on restaurant_settings
-- site_license yerine dükkan bazlı is_active kullanılır.

alter table public.restaurant_settings
  add column if not exists is_active boolean not null default true;

update public.restaurant_settings
set is_active = true
where is_active is null;
