create index weddings_user_id_idx on public.weddings(user_id);
create index weddings_slug_idx on public.weddings(slug);
create index weddings_created_at_idx on public.weddings(created_at);

create index events_wedding_id_idx on public.events(wedding_id);
create index events_event_date_idx on public.events(event_date);

create index rsvps_wedding_id_idx on public.rsvps(wedding_id);
create index rsvps_guest_phone_idx on public.rsvps(guest_phone);
create index rsvps_created_at_idx on public.rsvps(created_at);

create index rsvp_events_event_id_idx on public.rsvp_events(event_id);

create index gallery_media_wedding_id_idx on public.gallery_media(wedding_id);

create index payments_user_id_idx on public.payments(user_id);
create index payments_created_at_idx on public.payments(created_at);
