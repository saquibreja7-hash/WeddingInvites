create table public.gallery_media (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  media_url text not null,
  media_type public.media_type not null,
  caption text,
  sort_order integer not null default 0
);

alter table public.gallery_media enable row level security;

create policy "Published wedding media is public"
on public.gallery_media
for select
to anon, authenticated
using (
  wedding_id in (
    select id from public.weddings where is_published = true
  )
);

create policy "Owners can read media"
on public.gallery_media
for select
to authenticated
using (
  wedding_id in (
    select id from public.weddings where user_id = (select auth.uid())
  )
);

create policy "Owners can create media"
on public.gallery_media
for insert
to authenticated
with check (
  wedding_id in (
    select id from public.weddings where user_id = (select auth.uid())
  )
);

create policy "Owners can update media"
on public.gallery_media
for update
to authenticated
using (
  wedding_id in (
    select id from public.weddings where user_id = (select auth.uid())
  )
)
with check (
  wedding_id in (
    select id from public.weddings where user_id = (select auth.uid())
  )
);

create policy "Owners can delete media"
on public.gallery_media
for delete
to authenticated
using (
  wedding_id in (
    select id from public.weddings where user_id = (select auth.uid())
  )
);
