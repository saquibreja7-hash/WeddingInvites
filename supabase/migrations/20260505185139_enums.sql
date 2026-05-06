create type public.plan_type as enum ('free', 'pro', 'premium');
create type public.language_code as enum ('en', 'hi');
create type public.food_preference as enum ('veg', 'non_veg', 'jain');
create type public.media_type as enum ('image', 'video');
create type public.payment_status as enum ('created', 'paid', 'failed', 'refunded');
