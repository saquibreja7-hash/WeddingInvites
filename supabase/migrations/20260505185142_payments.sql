create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  razorpay_payment_id text,
  amount integer not null,
  plan public.plan_type not null,
  status public.payment_status not null default 'created',
  created_at timestamptz not null default now(),
  constraint payments_amount_positive check (amount > 0),
  constraint payments_razorpay_payment_unique unique (razorpay_payment_id)
);

alter table public.payments enable row level security;

create policy "Users can read own payments"
on public.payments
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create own payment records"
on public.payments
for insert
to authenticated
with check ((select auth.uid()) = user_id);
