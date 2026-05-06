create table public.weddings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  slug text not null,
  bride_name text not null,
  groom_name text not null,
  wedding_date date not null,
  cover_image_url text,
  story text,
  theme_id text not null default 'default',
  language public.language_code not null default 'en',
  password_hash text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint weddings_slug_unique unique (slug),
  constraint weddings_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create or replace function public.update_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger update_weddings_updated_at
before update on public.weddings
for each row execute function public.update_updated_at();

create or replace function public.is_slug_allowed(candidate text)
returns boolean
language sql
immutable
as $$
  select not exists (
    select 1
    from unnest(array['admin', 'api', 'auth', 'login', 'signup', 'support', 'www', 'sex', 'porn', 'fuck', 'shit']) blocked(word)
    where lower(candidate) = blocked.word
       or lower(candidate) like blocked.word || '-%'
       or lower(candidate) like '%-' || blocked.word
       or lower(candidate) like '%-' || blocked.word || '-%'
  );
$$;

alter table public.weddings
add constraint weddings_slug_allowed check (public.is_slug_allowed(slug));

alter table public.weddings enable row level security;

create policy "Published weddings are public"
on public.weddings
for select
to anon, authenticated
using (is_published = true);

create policy "Owners can read weddings"
on public.weddings
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Owners can create weddings"
on public.weddings
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Owners can update weddings"
on public.weddings
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Owners can delete weddings"
on public.weddings
for delete
to authenticated
using ((select auth.uid()) = user_id);
