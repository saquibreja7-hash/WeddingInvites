create table public.events (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  name text not null,
  event_date date not null,
  start_time time not null,
  end_time time,
  venue_name text not null,
  venue_address text not null,
  map_link text not null,
  dress_code text,
  description text,
  sort_order integer not null default 0
);

alter table public.events enable row level security;

create policy "Published wedding events are public"
on public.events
for select
to anon, authenticated
using (
  wedding_id in (
    select id from public.weddings where is_published = true
  )
);

create policy "Owners can read events"
on public.events
for select
to authenticated
using (
  wedding_id in (
    select id from public.weddings where user_id = (select auth.uid())
  )
);

create policy "Owners can create events"
on public.events
for insert
to authenticated
with check (
  wedding_id in (
    select id from public.weddings where user_id = (select auth.uid())
  )
);

create policy "Owners can update events"
on public.events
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

create policy "Owners can delete events"
on public.events
for delete
to authenticated
using (
  wedding_id in (
    select id from public.weddings where user_id = (select auth.uid())
  )
);
