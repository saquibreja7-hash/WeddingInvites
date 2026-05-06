create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  guest_name text not null,
  guest_phone text not null,
  attending boolean not null,
  guest_count integer not null default 1,
  food_preference public.food_preference not null,
  message text,
  created_at timestamptz not null default now(),
  constraint rsvps_guest_count_range check (guest_count between 1 and 10),
  constraint rsvps_guest_phone_e164 check (guest_phone ~ '^\+[1-9][0-9]{7,14}$'),
  constraint rsvps_wedding_phone_unique unique (wedding_id, guest_phone)
);

alter table public.rsvps enable row level security;

create policy "Guests can submit RSVPs for published weddings"
on public.rsvps
for insert
to anon, authenticated
with check (
  wedding_id in (
    select id from public.weddings where is_published = true
  )
);

create policy "Wedding owners can read RSVPs"
on public.rsvps
for select
to authenticated
using (
  wedding_id in (
    select id from public.weddings where user_id = (select auth.uid())
  )
);

create policy "Wedding owners can update RSVPs"
on public.rsvps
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

create policy "Wedding owners can delete RSVPs"
on public.rsvps
for delete
to authenticated
using (
  wedding_id in (
    select id from public.weddings where user_id = (select auth.uid())
  )
);
