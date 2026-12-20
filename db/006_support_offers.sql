-- Private supporter offers and researcher review workflow.

create table if not exists public.support_offers (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  resource_gap_id uuid references public.resource_gaps(id) on delete set null,
  supporter_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('funding', 'dataset', 'equipment', 'lab_access', 'cloud_credits', 'mentorship', 'expertise')),
  amount numeric,
  offer_details text not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'withdrawn')),
  response_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.support_offers enable row level security;

drop policy if exists "Offer participants can read support offers" on public.support_offers;
create policy "Offer participants can read support offers"
  on public.support_offers for select
  using (
    auth.uid() = supporter_id
    or exists (select 1 from public.projects where projects.id = support_offers.project_id and projects.owner_id = auth.uid())
  );

drop policy if exists "Supporters can create offers" on public.support_offers;
create policy "Supporters can create offers"
  on public.support_offers for insert
  with check (
    auth.uid() = supporter_id
    and exists (select 1 from public.profiles where profiles.id = auth.uid() and profiles.role = 'supporter')
    and exists (select 1 from public.projects where projects.id = support_offers.project_id and projects.status = 'published')
  );

drop policy if exists "Offer participants can update offers" on public.support_offers;
create policy "Offer participants can update offers"
  on public.support_offers for update
  using (
    auth.uid() = supporter_id
    or exists (select 1 from public.projects where projects.id = support_offers.project_id and projects.owner_id = auth.uid())
  )
  with check (
    auth.uid() = supporter_id
    or exists (select 1 from public.projects where projects.id = support_offers.project_id and projects.owner_id = auth.uid())
  );
