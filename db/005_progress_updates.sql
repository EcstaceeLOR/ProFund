-- Public progress updates and owner controls for project impact portfolios.

create table if not exists public.project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  milestone_id uuid references public.milestones(id) on delete set null,
  title text not null,
  body text not null,
  evidence_url text,
  created_at timestamptz not null default now()
);

alter table public.project_updates enable row level security;

drop policy if exists "Published project updates are publicly readable" on public.project_updates;
create policy "Published project updates are publicly readable"
  on public.project_updates for select
  using (exists (
    select 1 from public.projects
    where public.projects.id = project_updates.project_id
      and public.projects.status = 'published'
  ));

drop policy if exists "Owners can read project updates" on public.project_updates;
create policy "Owners can read project updates"
  on public.project_updates for select
  using (auth.uid() = author_id);

drop policy if exists "Owners can create project updates" on public.project_updates;
create policy "Owners can create project updates"
  on public.project_updates for insert
  with check (
    auth.uid() = author_id
    and exists (select 1 from public.projects where projects.id = project_updates.project_id and projects.owner_id = auth.uid())
  );

drop policy if exists "Owners can update project updates" on public.project_updates;
create policy "Owners can update project updates"
  on public.project_updates for update
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

drop policy if exists "Owners can delete project updates" on public.project_updates;
create policy "Owners can delete project updates"
  on public.project_updates for delete
  using (auth.uid() = author_id);
