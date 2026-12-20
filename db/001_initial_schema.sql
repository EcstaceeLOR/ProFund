-- ProFund database foundation.
-- Apply with the project's selected Postgres/Supabase migration runner.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key,
  role text not null check (role in ('researcher', 'supporter', 'reviewer')),
  full_name text not null,
  organisation text,
  bio text,
  focus_areas text[] not null default '{}',
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id),
  title text not null,
  summary text not null,
  research_area text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  verification_status text not null default 'not_started' check (verification_status in ('not_started', 'submitted', 'needs_changes', 'verified', 'rejected')),
  impact_statement text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.resource_gaps (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  kind text not null check (kind in ('funding', 'dataset', 'equipment', 'lab_access', 'cloud_credits', 'mentorship', 'expertise')),
  description text not null,
  target_amount numeric,
  status text not null default 'open' check (status in ('open', 'fulfilled', 'closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  due_date date,
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'submitted', 'accepted', 'blocked')),
  evidence_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
