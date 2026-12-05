-- DOF Community Library v1
-- Run once in Supabase > SQL Editor.
-- Gives Community Account members private saved stories, followed artists and reading lists.

create table if not exists public.community_saved_stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 180),
  url text not null check (url ~ '^https?://'),
  category text,
  cover_image_url text,
  created_at timestamptz not null default now(),
  unique (user_id, url)
);

create table if not exists public.community_followed_artists (
  user_id uuid not null references auth.users(id) on delete cascade,
  artist_user_id uuid not null references public.artist_profiles(user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, artist_user_id),
  check (user_id <> artist_user_id)
);

create table if not exists public.community_reading_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  description text,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.community_reading_list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.community_reading_lists(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 180),
  url text not null check (url ~ '^https?://'),
  created_at timestamptz not null default now(),
  unique (list_id, url)
);

create index if not exists community_saved_stories_user_idx
  on public.community_saved_stories(user_id, created_at desc);
create index if not exists community_followed_artists_user_idx
  on public.community_followed_artists(user_id, created_at desc);
create index if not exists community_reading_lists_user_idx
  on public.community_reading_lists(user_id, created_at desc);
create index if not exists community_reading_list_items_list_idx
  on public.community_reading_list_items(list_id, created_at desc);

alter table public.community_saved_stories enable row level security;
alter table public.community_followed_artists enable row level security;
alter table public.community_reading_lists enable row level security;
alter table public.community_reading_list_items enable row level security;

grant select, insert, delete on public.community_saved_stories to authenticated;
grant select, insert, delete on public.community_followed_artists to authenticated;
grant select, insert, update, delete on public.community_reading_lists to authenticated;
grant select, insert, delete on public.community_reading_list_items to authenticated;

drop policy if exists "Members manage own saved stories" on public.community_saved_stories;
create policy "Members manage own saved stories"
on public.community_saved_stories for all to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Members manage own followed artists" on public.community_followed_artists;
create policy "Members manage own followed artists"
on public.community_followed_artists for all to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Members manage own reading lists" on public.community_reading_lists;
create policy "Members manage own reading lists"
on public.community_reading_lists for all to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Members manage own reading list items" on public.community_reading_list_items;
create policy "Members manage own reading list items"
on public.community_reading_list_items for all to authenticated
using (
  user_id = auth.uid()
  and exists (
    select 1 from public.community_reading_lists l
    where l.id = list_id and l.user_id = auth.uid()
  )
)
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.community_reading_lists l
    where l.id = list_id and l.user_id = auth.uid()
  )
);
