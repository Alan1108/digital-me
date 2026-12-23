-- Only this GitHub account may edit. 49099639 is the numeric id of github.com/Alan1108.
create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from auth.identities
    where user_id = auth.uid() and provider = 'github' and provider_id = '49099639'
  );
$$;

create table public.links (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('projects', 'social', 'contact')),
  title_en text not null check (title_en <> ''),
  title_es text not null check (title_es <> ''),
  note_en text not null default '',
  note_es text not null default '',
  url text not null check (url ~* '^(https?://|mailto:)'),
  position integer not null default 0,
  visible boolean not null default true
);

alter table public.links enable row level security;

revoke all on public.links from anon, authenticated;
grant select on public.links to anon;
grant select, insert, update, delete on public.links to authenticated;

create policy "public reads visible links" on public.links
  for select to anon, authenticated using (visible);
create policy "admin does everything" on public.links
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
