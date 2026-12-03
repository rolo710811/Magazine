-- DOF Editorial CMS v1
-- Run once in Supabase > SQL Editor. Editorial administrators are added manually by the project owner.
create table if not exists public.editorial_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.editorial_admins enable row level security;
grant select on public.editorial_admins to authenticated;
drop policy if exists "Editors can view their own editor access" on public.editorial_admins;
create policy "Editors can view their own editor access"
on public.editorial_admins for select to authenticated
using (user_id = auth.uid());

create table if not exists public.editorial_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete restrict,
  title text not null check (char_length(title) between 5 and 180),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  excerpt text not null check (char_length(excerpt) between 20 and 360),
  body text not null check (char_length(body) >= 80),
  category text not null check (category in (
    'Image Galleries','Photographer Interviews','Tutorials and Tech Tips',
    'Stories Behind the Images','Equipment and Software Reviews',
    'Reports and Photo Essays','Resources and Events','Opinion and Debate'
  )),
  cover_image_path text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists editorial_posts_public_idx on public.editorial_posts(status,published_at desc);
create index if not exists editorial_posts_author_idx on public.editorial_posts(author_id,updated_at desc);
alter table public.editorial_posts enable row level security;
grant select on public.editorial_posts to anon, authenticated;
grant insert, update, delete on public.editorial_posts to authenticated;
drop policy if exists "Public can read published editorial posts" on public.editorial_posts;
create policy "Public can read published editorial posts"
on public.editorial_posts for select to anon, authenticated
using (status = 'published' or author_id = auth.uid() or exists (
  select 1 from public.editorial_admins ea where ea.user_id = auth.uid()
));
drop policy if exists "Editorial admins can create posts" on public.editorial_posts;
create policy "Editorial admins can create posts"
on public.editorial_posts for insert to authenticated
with check (author_id = auth.uid() and exists (
  select 1 from public.editorial_admins ea where ea.user_id = auth.uid()
));
drop policy if exists "Editorial admins can update posts" on public.editorial_posts;
create policy "Editorial admins can update posts"
on public.editorial_posts for update to authenticated
using (exists (select 1 from public.editorial_admins ea where ea.user_id = auth.uid()))
with check (exists (select 1 from public.editorial_admins ea where ea.user_id = auth.uid()));
drop policy if exists "Editorial admins can delete posts" on public.editorial_posts;
create policy "Editorial admins can delete posts"
on public.editorial_posts for delete to authenticated
using (exists (select 1 from public.editorial_admins ea where ea.user_id = auth.uid()));

create table if not exists public.editorial_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  contributor_name text not null check (char_length(contributor_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254),
  pitch_title text not null check (char_length(pitch_title) between 5 and 180),
  contribution_type text not null check (contribution_type in (
    'Photo essay','Photographer interview','Tutorial or tech tip',
    'Story behind an image','Equipment or software review',
    'Opinion or debate','Event or resource','Other'
  )),
  summary text not null check (char_length(summary) between 30 and 3000),
  portfolio_url text,
  status text not null default 'pending' check (status in ('pending','in_review','accepted','declined')),
  created_at timestamptz not null default now()
);
create index if not exists editorial_submissions_status_idx on public.editorial_submissions(status,created_at desc);
alter table public.editorial_submissions enable row level security;
grant insert on public.editorial_submissions to anon, authenticated;
grant select, update on public.editorial_submissions to authenticated;
drop policy if exists "Visitors can send editorial pitches" on public.editorial_submissions;
create policy "Visitors can send editorial pitches"
on public.editorial_submissions for insert to anon, authenticated
with check (
  char_length(contributor_name) between 2 and 120
  and char_length(email) between 5 and 254
  and char_length(pitch_title) between 5 and 180
  and char_length(summary) between 30 and 3000
  and status = 'pending'
  and (user_id is null or user_id = auth.uid())
);
drop policy if exists "Editors can review editorial pitches" on public.editorial_submissions;
create policy "Editors can review editorial pitches"
on public.editorial_submissions for select to authenticated
using (exists (select 1 from public.editorial_admins ea where ea.user_id = auth.uid()));
drop policy if exists "Editors can update editorial pitch status" on public.editorial_submissions;
create policy "Editors can update editorial pitch status"
on public.editorial_submissions for update to authenticated
using (exists (select 1 from public.editorial_admins ea where ea.user_id = auth.uid()))
with check (exists (select 1 from public.editorial_admins ea where ea.user_id = auth.uid()));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('editorial-media','editorial-media',true,10485760,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=10485760,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "Public can view DOF editorial media" on storage.objects;
create policy "Public can view DOF editorial media"
on storage.objects for select to anon, authenticated
using (bucket_id='editorial-media');
drop policy if exists "Editorial admins can upload editorial media" on storage.objects;
create policy "Editorial admins can upload editorial media"
on storage.objects for insert to authenticated
with check (bucket_id='editorial-media' and (storage.foldername(name))[1]=auth.uid()::text
and exists (select 1 from public.editorial_admins ea where ea.user_id=auth.uid()));
drop policy if exists "Editorial admins can update editorial media" on storage.objects;
create policy "Editorial admins can update editorial media"
on storage.objects for update to authenticated
using (bucket_id='editorial-media' and (storage.foldername(name))[1]=auth.uid()::text
and exists (select 1 from public.editorial_admins ea where ea.user_id=auth.uid()))
with check (bucket_id='editorial-media' and (storage.foldername(name))[1]=auth.uid()::text
and exists (select 1 from public.editorial_admins ea where ea.user_id=auth.uid()));
drop policy if exists "Editorial admins can delete editorial media" on storage.objects;
create policy "Editorial admins can delete editorial media"
on storage.objects for delete to authenticated
using (bucket_id='editorial-media' and (storage.foldername(name))[1]=auth.uid()::text
and exists (select 1 from public.editorial_admins ea where ea.user_id=auth.uid()));
