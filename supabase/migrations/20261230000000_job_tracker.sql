-- Add application tracking fields to saved jobs.
alter table public.saved_jobs
  add column company text,
  add column status text not null default 'saved',
  add column applied_on date,
  add column follow_up_on date,
  add column notes text;

alter table public.saved_jobs
  add constraint saved_jobs_company_length_check
    check (company is null or char_length(company) <= 120),
  add constraint saved_jobs_status_check
    check (status in ('saved','applied','interview','offer','rejected')),
  add constraint saved_jobs_notes_length_check
    check (notes is null or char_length(notes) <= 2000);
