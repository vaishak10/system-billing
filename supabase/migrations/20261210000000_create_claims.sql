-- Claims table for insurance billing management
create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  claim_number text not null unique,
  patient_name text not null,
  payer_name text not null,
  service_date date not null,
  billed_amount numeric(12, 2) not null check (billed_amount >= 0),
  status text not null default 'Draft' check (
    status in ('Draft', 'Submitted', 'Under Review', 'Approved', 'Paid', 'Denied')
  ),
  billing_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Activity & status history table
create table if not exists public.claim_activity (
  id uuid primary key default gen_random_uuid(),
  claim_id uuid not null references public.claims(id) on delete cascade,
  action text not null,
  details text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists claims_status_idx on public.claims (status);
create index if not exists claims_service_date_idx on public.claims (service_date desc);
create index if not exists claim_activity_claim_id_idx on public.claim_activity (claim_id, created_at desc);

-- Keep updated_at current on row updates
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists claims_set_updated_at on public.claims;
create trigger claims_set_updated_at
before update on public.claims
for each row
execute function public.set_updated_at();

-- Enable Row-Level Security
alter table public.claims enable row level security;
alter table public.claim_activity enable row level security;

-- Local billing app policies (no auth gate required in this starter environment)
drop policy if exists "Allow read claims" on public.claims;
create policy "Allow read claims"
  on public.claims for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow insert claims" on public.claims;
create policy "Allow insert claims"
  on public.claims for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow update claims" on public.claims;
create policy "Allow update claims"
  on public.claims for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow delete claims" on public.claims;
create policy "Allow delete claims"
  on public.claims for delete
  to anon, authenticated
  using (true);

drop policy if exists "Allow read claim_activity" on public.claim_activity;
create policy "Allow read claim_activity"
  on public.claim_activity for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow insert claim_activity" on public.claim_activity;
create policy "Allow insert claim_activity"
  on public.claim_activity for insert
  to anon, authenticated
  with check (true);
