insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin
)
values (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-1111-1111-111111111111',
  'authenticated',
  'authenticated',
  'demo@shaadiinvite.test',
  crypt('Password123!', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Priya Sharma"}'::jsonb,
  false
)
on conflict (id) do nothing;

insert into public.users (id, email, phone, full_name, plan)
values (
  '11111111-1111-1111-1111-111111111111',
  'demo@shaadiinvite.test',
  '+919876543210',
  'Priya Sharma',
  'pro'
)
on conflict (id) do update
set
  email = excluded.email,
  phone = excluded.phone,
  full_name = excluded.full_name,
  plan = excluded.plan;

insert into public.weddings (
  id,
  user_id,
  slug,
  bride_name,
  groom_name,
  wedding_date,
  cover_image_url,
  story,
  theme_id,
  language,
  is_published
)
values (
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'priya-rohan-2026',
  'Priya',
  'Rohan',
  '2026-11-15',
  'https://res.cloudinary.com/demo/image/upload/sample.jpg',
  'We met through friends, bonded over food and travel, and are excited to celebrate with everyone we love.',
  'royal',
  'en',
  true
)
on conflict (id) do update
set
  slug = excluded.slug,
  bride_name = excluded.bride_name,
  groom_name = excluded.groom_name,
  wedding_date = excluded.wedding_date,
  cover_image_url = excluded.cover_image_url,
  story = excluded.story,
  theme_id = excluded.theme_id,
  language = excluded.language,
  is_published = excluded.is_published;

insert into public.events (
  id,
  wedding_id,
  name,
  event_date,
  start_time,
  end_time,
  venue_name,
  venue_address,
  map_link,
  dress_code,
  description,
  sort_order
)
values
  ('33333333-3333-3333-3333-333333333331', '22222222-2222-2222-2222-222222222222', 'Haldi', '2026-11-13', '10:00', '12:00', 'The Courtyard', 'MG Road, Bengaluru, Karnataka', 'https://maps.google.com/?q=MG+Road+Bengaluru', 'Yellow', 'A joyful morning ceremony with close family.', 1),
  ('33333333-3333-3333-3333-333333333332', '22222222-2222-2222-2222-222222222222', 'Mehendi', '2026-11-13', '17:00', '20:00', 'Garden Pavilion', 'Indiranagar, Bengaluru, Karnataka', 'https://maps.google.com/?q=Indiranagar+Bengaluru', 'Green festive', 'Mehendi, music, and snacks.', 2),
  ('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'Sangeet', '2026-11-14', '19:00', '23:00', 'Grand Ballroom', 'Lavelle Road, Bengaluru, Karnataka', 'https://maps.google.com/?q=Lavelle+Road+Bengaluru', 'Cocktail Indian', 'Dance performances followed by dinner.', 3),
  ('33333333-3333-3333-3333-333333333334', '22222222-2222-2222-2222-222222222222', 'Wedding', '2026-11-15', '09:30', '13:00', 'Temple Hall', 'Basavanagudi, Bengaluru, Karnataka', 'https://maps.google.com/?q=Basavanagudi+Bengaluru', 'Traditional', 'The wedding ceremony and lunch.', 4),
  ('33333333-3333-3333-3333-333333333335', '22222222-2222-2222-2222-222222222222', 'Reception', '2026-11-15', '19:30', '23:00', 'The Royal Orchid', 'Old Airport Road, Bengaluru, Karnataka', 'https://maps.google.com/?q=Old+Airport+Road+Bengaluru', 'Formal', 'Dinner reception with family and friends.', 5)
on conflict (id) do update
set
  name = excluded.name,
  event_date = excluded.event_date,
  start_time = excluded.start_time,
  end_time = excluded.end_time,
  venue_name = excluded.venue_name,
  venue_address = excluded.venue_address,
  map_link = excluded.map_link,
  dress_code = excluded.dress_code,
  description = excluded.description,
  sort_order = excluded.sort_order;

insert into public.rsvps (
  id,
  wedding_id,
  guest_name,
  guest_phone,
  attending,
  guest_count,
  food_preference,
  message
)
values
  ('44444444-4444-4444-4444-444444444441', '22222222-2222-2222-2222-222222222222', 'Aarav Mehta', '+919900000001', true, 2, 'veg', 'Excited to celebrate with you.'),
  ('44444444-4444-4444-4444-444444444442', '22222222-2222-2222-2222-222222222222', 'Ananya Rao', '+919900000002', true, 1, 'jain', null),
  ('44444444-4444-4444-4444-444444444443', '22222222-2222-2222-2222-222222222222', 'Kabir Singh', '+919900000003', true, 4, 'non_veg', 'Congratulations!'),
  ('44444444-4444-4444-4444-444444444444', '22222222-2222-2222-2222-222222222222', 'Meera Iyer', '+919900000004', false, 1, 'veg', 'Sorry to miss it. Sending love.'),
  ('44444444-4444-4444-4444-444444444445', '22222222-2222-2222-2222-222222222222', 'Neha Kapoor', '+919900000005', true, 2, 'veg', null)
on conflict (wedding_id, guest_phone) do update
set
  guest_name = excluded.guest_name,
  attending = excluded.attending,
  guest_count = excluded.guest_count,
  food_preference = excluded.food_preference,
  message = excluded.message;

insert into public.rsvp_events (rsvp_id, event_id)
values
  ('44444444-4444-4444-4444-444444444441', '33333333-3333-3333-3333-333333333333'),
  ('44444444-4444-4444-4444-444444444441', '33333333-3333-3333-3333-333333333334'),
  ('44444444-4444-4444-4444-444444444441', '33333333-3333-3333-3333-333333333335'),
  ('44444444-4444-4444-4444-444444444442', '33333333-3333-3333-3333-333333333334'),
  ('44444444-4444-4444-4444-444444444443', '33333333-3333-3333-3333-333333333332'),
  ('44444444-4444-4444-4444-444444444443', '33333333-3333-3333-3333-333333333333'),
  ('44444444-4444-4444-4444-444444444443', '33333333-3333-3333-3333-333333333334'),
  ('44444444-4444-4444-4444-444444444445', '33333333-3333-3333-3333-333333333331'),
  ('44444444-4444-4444-4444-444444444445', '33333333-3333-3333-3333-333333333334'),
  ('44444444-4444-4444-4444-444444444445', '33333333-3333-3333-3333-333333333335')
on conflict do nothing;
