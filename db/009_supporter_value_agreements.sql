alter table public.projects
  add column if not exists supporter_benefits text;

alter table public.support_offers
  add column if not exists supporter_expectations text,
  add column if not exists researcher_response text,
  add column if not exists agreed_terms text;

alter table public.support_offers
  drop constraint if exists support_offers_status_check;

alter table public.support_offers
  add constraint support_offers_status_check
  check (status in ('pending', 'revised', 'accepted', 'declined', 'withdrawn'));
