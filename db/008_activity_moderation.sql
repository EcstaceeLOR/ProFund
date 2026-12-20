create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  href text not null default '/dashboard',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_recipient_created_idx on public.notifications(recipient_id, created_at desc);
alter table public.notifications enable row level security;
create policy "Recipients read notifications" on public.notifications for select using (recipient_id = auth.uid());
create policy "Recipients mark notifications read" on public.notifications for update using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

create table if not exists public.project_reports (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (reason in ('misleading', 'unsafe', 'spam', 'other')),
  details text not null,
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  reviewer_id uuid references public.profiles(id),
  reviewer_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
alter table public.project_reports enable row level security;
create policy "Reporters and reviewers read reports" on public.project_reports for select using (reporter_id = auth.uid() or exists (select 1 from public.profiles where id = auth.uid() and role = 'reviewer'));
create policy "Signed in users report published projects" on public.project_reports for insert with check (reporter_id = auth.uid() and exists (select 1 from public.projects where id = project_reports.project_id and status = 'published'));
create policy "Reviewers handle reports" on public.project_reports for update using (exists (select 1 from public.profiles where id = auth.uid() and role = 'reviewer')) with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'reviewer'));

create or replace function public.notify_support_offer() returns trigger language plpgsql security definer set search_path = public as $$
declare owner uuid;
begin
  select owner_id into owner from public.projects where id = new.project_id;
  if tg_op = 'INSERT' then
    insert into public.notifications(recipient_id,title,body,href) values (owner,'New support offer','A supporter offered a resource for your project.','/dashboard');
  elsif new.status is distinct from old.status then
    insert into public.notifications(recipient_id,title,body,href) values (new.supporter_id,'Offer ' || new.status,'Your support offer has been reviewed.','/dashboard');
  end if;
  return new;
end $$;
drop trigger if exists notify_support_offer on public.support_offers;
create trigger notify_support_offer after insert or update of status on public.support_offers for each row execute function public.notify_support_offer();

create or replace function public.notify_verification_result() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status and new.status <> 'submitted' then
    insert into public.notifications(recipient_id,title,body,href) values (new.researcher_id,'Verification ' || replace(new.status,'_',' '),'Your affiliation review has a new decision.','/dashboard');
  end if;
  return new;
end $$;
drop trigger if exists notify_verification_result on public.verification_requests;
create trigger notify_verification_result after update of status on public.verification_requests for each row execute function public.notify_verification_result();

create or replace function public.notify_report_result() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    insert into public.notifications(recipient_id,title,body,href) values (new.reporter_id,'Report ' || new.status,'Your project report has been reviewed.','/dashboard');
  end if;
  return new;
end $$;
drop trigger if exists notify_report_result on public.project_reports;
create trigger notify_report_result after update of status on public.project_reports for each row execute function public.notify_report_result();
