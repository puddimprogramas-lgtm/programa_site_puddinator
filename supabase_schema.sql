-- PUDDINATORR: banco e permissões do painel
-- Execute no SQL Editor do seu projeto Supabase.

create table if not exists public.public_links (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  url text not null,
  icon text not null default '✦',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.public_links enable row level security;
alter table public.site_admins enable row level security;

-- Visitantes podem ler apenas links ativos.
drop policy if exists "Public can read active links" on public.public_links;
create policy "Public can read active links"
on public.public_links for select
to anon, authenticated
using (is_active = true or exists (
  select 1 from public.site_admins a where a.user_id = (select auth.uid())
));

-- Administradores podem gerenciar todos os links.
drop policy if exists "Admins can manage links" on public.public_links;
create policy "Admins can manage links"
on public.public_links for all
to authenticated
using (exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())))
with check (exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())));

-- O usuário autenticado só consegue verificar a própria associação de admin.
drop policy if exists "Admins can read own admin record" on public.site_admins;
create policy "Admins can read own admin record"
on public.site_admins for select
to authenticated
using (user_id = (select auth.uid()));

grant select on public.public_links to anon, authenticated;
grant insert, update, delete on public.public_links to authenticated;
grant select on public.site_admins to authenticated;

-- Depois de criar seu usuário em Authentication > Users,
-- substitua COLE_O_UUID_DO_USUARIO pelo UUID dele e execute:
-- insert into public.site_admins (user_id)
-- values ('COLE_O_UUID_DO_USUARIO');

-- ============================================================
-- LINKS PROFISSIONAIS (página profissional.html)
-- Mesma estrutura da tabela public_links.
-- ============================================================

create table if not exists public.professional_links (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  url text not null,
  icon text not null default '✦',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.professional_links enable row level security;

-- Visitantes podem ler apenas links ativos.
drop policy if exists "Public can read active professional links" on public.professional_links;
create policy "Public can read active professional links"
on public.professional_links for select
to anon, authenticated
using (is_active = true or exists (
  select 1 from public.site_admins a where a.user_id = (select auth.uid())
));

-- Administradores podem gerenciar todos os links profissionais.
drop policy if exists "Admins can manage professional links" on public.professional_links;
create policy "Admins can manage professional links"
on public.professional_links for all
to authenticated
using (exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())))
with check (exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())));

grant select on public.professional_links to anon, authenticated;
grant insert, update, delete on public.professional_links to authenticated;
