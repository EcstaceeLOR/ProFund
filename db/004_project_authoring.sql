-- Owner-only authoring access for researcher projects, gaps, and milestones.

drop policy if exists "Researchers can read their own projects" on public.projects;
create policy "Researchers can read their own projects"
  on public.projects for select
  using (auth.uid() = owner_id);

drop policy if exists "Researchers can create their own projects" on public.projects;
create policy "Researchers can create their own projects"
  on public.projects for insert
  with check (
    auth.uid() = owner_id
    and exists (select 1 from public.profiles where profiles.id = auth.uid() and profiles.role = 'researcher')
  );

drop policy if exists "Researchers can update their own projects" on public.projects;
create policy "Researchers can update their own projects"
  on public.projects for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Researchers can delete their own projects" on public.projects;
create policy "Researchers can delete their own projects"
  on public.projects for delete
  using (auth.uid() = owner_id);

drop policy if exists "Owners can read project gaps" on public.resource_gaps;
create policy "Owners can read project gaps"
  on public.resource_gaps for select
  using (exists (select 1 from public.projects where projects.id = resource_gaps.project_id and projects.owner_id = auth.uid()));

drop policy if exists "Owners can create project gaps" on public.resource_gaps;
create policy "Owners can create project gaps"
  on public.resource_gaps for insert
  with check (exists (select 1 from public.projects where projects.id = resource_gaps.project_id and projects.owner_id = auth.uid()));

drop policy if exists "Owners can update project gaps" on public.resource_gaps;
create policy "Owners can update project gaps"
  on public.resource_gaps for update
  using (exists (select 1 from public.projects where projects.id = resource_gaps.project_id and projects.owner_id = auth.uid()));

drop policy if exists "Owners can delete project gaps" on public.resource_gaps;
create policy "Owners can delete project gaps"
  on public.resource_gaps for delete
  using (exists (select 1 from public.projects where projects.id = resource_gaps.project_id and projects.owner_id = auth.uid()));

drop policy if exists "Owners can read project milestones" on public.milestones;
create policy "Owners can read project milestones"
  on public.milestones for select
  using (exists (select 1 from public.projects where projects.id = milestones.project_id and projects.owner_id = auth.uid()));

drop policy if exists "Owners can create project milestones" on public.milestones;
create policy "Owners can create project milestones"
  on public.milestones for insert
  with check (exists (select 1 from public.projects where projects.id = milestones.project_id and projects.owner_id = auth.uid()));

drop policy if exists "Owners can update project milestones" on public.milestones;
create policy "Owners can update project milestones"
  on public.milestones for update
  using (exists (select 1 from public.projects where projects.id = milestones.project_id and projects.owner_id = auth.uid()));

drop policy if exists "Owners can delete project milestones" on public.milestones;
create policy "Owners can delete project milestones"
  on public.milestones for delete
  using (exists (select 1 from public.projects where projects.id = milestones.project_id and projects.owner_id = auth.uid()));
