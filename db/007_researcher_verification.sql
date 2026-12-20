-- Private researcher affiliation evidence and reviewer decisions.

create table if not exists public.verification_requests (
  id uuid primary key default gen_random_uuid(),
  researcher_id uuid not null references public.profiles(id) on delete cascade,
  institution text not null,
  department text not null,
  supervisor_name text,
  evidence_type text not null check (evidence_type in ('institution_email', 'student_id', 'supervisor_confirmation', 'approved_proposal', 'other')),
  evidence_url text not null,
  researcher_note text,
  status text not null default 'submitted' check (status in ('submitted', 'needs_changes', 'verified', 'rejected')),
  reviewer_id uuid references public.profiles(id) on delete set null,
  reviewer_note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists verification_status text not null default 'not_started'
  check (verification_status in ('not_started', 'submitted', 'needs_changes', 'verified', 'rejected'));

create index if not exists verification_requests_status_created_idx on public.verification_requests(status, created_at);
create index if not exists verification_requests_researcher_idx on public.verification_requests(researcher_id, created_at desc);

alter table public.verification_requests enable row level security;

drop policy if exists "Researchers can read their verification requests" on public.verification_requests;
create policy "Researchers can read their verification requests"
  on public.verification_requests for select
  using (auth.uid() = researcher_id);

drop policy if exists "Reviewers can read verification requests" on public.verification_requests;
create policy "Reviewers can read verification requests"
  on public.verification_requests for select
  using (exists (select 1 from public.profiles where profiles.id = auth.uid() and profiles.role = 'reviewer'));

drop policy if exists "Researchers can submit verification requests" on public.verification_requests;
create policy "Researchers can submit verification requests"
  on public.verification_requests for insert
  with check (
    auth.uid() = researcher_id
    and exists (select 1 from public.profiles where profiles.id = auth.uid() and profiles.role = 'researcher')
  );

drop policy if exists "Reviewers can update verification requests" on public.verification_requests;
create policy "Reviewers can update verification requests"
  on public.verification_requests for update
  using (exists (select 1 from public.profiles where profiles.id = auth.uid() and profiles.role = 'reviewer'))
  with check (exists (select 1 from public.profiles where profiles.id = auth.uid() and profiles.role = 'reviewer'));

create or replace function public.sync_researcher_verification_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles set verification_status = new.status, updated_at = now() where id = new.researcher_id;
  update public.projects set verification_status = new.status, updated_at = now() where owner_id = new.researcher_id;
  return new;
end;
$$;

drop trigger if exists sync_researcher_verification_status on public.verification_requests;
create trigger sync_researcher_verification_status
after insert or update of status on public.verification_requests
for each row execute function public.sync_researcher_verification_status();
