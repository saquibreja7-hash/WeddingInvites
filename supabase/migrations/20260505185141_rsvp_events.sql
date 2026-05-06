create table public.rsvp_events (
  rsvp_id uuid not null references public.rsvps(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  primary key (rsvp_id, event_id)
);

alter table public.rsvp_events enable row level security;

create policy "Guests can attach events to submitted RSVPs"
on public.rsvp_events
for insert
to anon, authenticated
with check (
  rsvp_id in (
    select r.id
    from public.rsvps r
    join public.weddings w on w.id = r.wedding_id
    where w.is_published = true
  )
  and event_id in (
    select e.id
    from public.events e
    join public.weddings w on w.id = e.wedding_id
    where w.is_published = true
  )
);

create policy "Wedding owners can read RSVP event selections"
on public.rsvp_events
for select
to authenticated
using (
  rsvp_id in (
    select r.id
    from public.rsvps r
    join public.weddings w on w.id = r.wedding_id
    where w.user_id = (select auth.uid())
  )
);

create policy "Wedding owners can update RSVP event selections"
on public.rsvp_events
for update
to authenticated
using (
  rsvp_id in (
    select r.id
    from public.rsvps r
    join public.weddings w on w.id = r.wedding_id
    where w.user_id = (select auth.uid())
  )
)
with check (
  rsvp_id in (
    select r.id
    from public.rsvps r
    join public.weddings w on w.id = r.wedding_id
    where w.user_id = (select auth.uid())
  )
);

create policy "Wedding owners can delete RSVP event selections"
on public.rsvp_events
for delete
to authenticated
using (
  rsvp_id in (
    select r.id
    from public.rsvps r
    join public.weddings w on w.id = r.wedding_id
    where w.user_id = (select auth.uid())
  )
);
