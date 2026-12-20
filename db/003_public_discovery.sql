-- Public discovery access for published projects and their public progress.

alter table public.projects enable row level security;
alter table public.resource_gaps enable row level security;
alter table public.milestones enable row level security;

drop policy if exists "Published projects are publicly readable" on public.projects;
create policy "Published projects are publicly readable" on public.projects for select using (status = 'published');

drop policy if exists "Published project gaps are publicly readable" on public.resource_gaps;
create policy "Published project gaps are publicly readable" on public.resource_gaps for select using (exists (select 1 from public.projects where public.projects.id = resource_gaps.project_id and public.projects.status = 'published'));

drop policy if exists "Published project milestones are publicly readable" on public.milestones;
create policy "Published project milestones are publicly readable" on public.milestones for select using (exists (select 1 from public.projects where public.projects.id = milestones.project_id and public.projects.status = 'published'));
