-- Patiswiss site license kill-switch
-- Supabase SQL Editor'de calistirin.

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
