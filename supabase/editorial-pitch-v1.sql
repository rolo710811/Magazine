-- DOF Editorial Pitch submissions v1
-- Run once in Supabase > SQL Editor.
-- Public visitors may submit proposals. Submitted proposals are private to the editorial team.

create table if not exists public.editorial_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  contributor_name text not null check (char_length(contributor_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254),
  pitch_title text not null check (char_length(pitch_title) between 3 and 180),
  contribution_type text not null check (contribution_type in (
    'Photo essay',
    'Photographer interview',
    'Tutorial or tech tip',
    'Story behind an image',
    'Equipment or software review',
    'Opinion or debate',
    'Event or resource',
    'Other'
  )),
  summary text not null check (char_length(summary) between 30 and 3000),
  portfolio_url text check (
    portfolio_url is null or portfolio_url ~ '^https?://'
  ),
  status text not null default 'pending' check (status in ('pending','in_review','accepted','declined')),
  created_at timestamptz not null default now()
);

create index if not exists editorial_submissions_created_idx
  on public.editorial_submissions(created_at desc);

alter table public.editorial_submissions enable row level security;

grant insert on public.editorial_submissions to anon, authenticated;

drop policy if exists "Anyone can submit an editorial pitch" on public.editorial_submissions;
create policy "Anyone can submit an editorial pitch"
on public.editorial_submissions
for insert
to anon, authenticated
with check (
  status = 'pending'
  and (user_id is null or user_id = auth.uid())
);

-- Deliberately no public SELECT, UPDATE, or DELETE policy:
-- proposals are not exposed to visitors or community members.
