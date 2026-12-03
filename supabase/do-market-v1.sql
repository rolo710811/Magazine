-- DOF Market v1: VIP-only seller listings
-- Run in Supabase SQL Editor after reviewing the backup.
create table if not exists public.market_products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 140),
  description text not null check (char_length(description) between 10 and 5000),
  product_type text not null check (product_type in ('physical','digital')),
  category text not null default 'Photography',
  price numeric(10,2) not null check (price > 0),
  currency char(3) not null default 'CAD',
  image_path text,
  dimensions text,
  edition_details text,
  delivery_details text,
  digital_format text,
  licence_terms text,
  status text not null default 'draft'
    check (status in ('draft','published','archived','sold')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists market_products_public_idx
  on public.market_products (status, product_type, created_at desc);
create index if not exists market_products_seller_idx
  on public.market_products (seller_id, created_at desc);

alter table public.market_products enable row level security;
grant select on public.market_products to anon, authenticated;
grant insert, update, delete on public.market_products to authenticated;

drop policy if exists "Public can view published market products" on public.market_products;
create policy "Public can view published market products"
on public.market_products for select to anon, authenticated
using (status = 'published' or auth.uid() = seller_id);

drop policy if exists "VIP artists can create market products" on public.market_products;
create policy "VIP artists can create market products"
on public.market_products for insert to authenticated
with check (
  auth.uid() = seller_id
  and exists (
    select 1 from public.artist_profiles ap
    where ap.user_id = auth.uid() and ap.membership_type = 'vip'
  )
);

drop policy if exists "VIP artists can update own market products" on public.market_products;
create policy "VIP artists can update own market products"
on public.market_products for update to authenticated
using (
  auth.uid() = seller_id
  and exists (
    select 1 from public.artist_profiles ap
    where ap.user_id = auth.uid() and ap.membership_type = 'vip'
  )
)
with check (
  auth.uid() = seller_id
  and exists (
    select 1 from public.artist_profiles ap
    where ap.user_id = auth.uid() and ap.membership_type = 'vip'
  )
);

drop policy if exists "VIP artists can delete own market products" on public.market_products;
create policy "VIP artists can delete own market products"
on public.market_products for delete to authenticated
using (
  auth.uid() = seller_id
  and exists (
    select 1 from public.artist_profiles ap
    where ap.user_id = auth.uid() and ap.membership_type = 'vip'
  )
);

-- Public product images; uploads and deletion restricted to the owning VIP artist.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'market-product-images',
  'market-product-images',
  true,
  10485760,
  array['image/jpeg','image/png','image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view market product images" on storage.objects;
create policy "Public can view market product images"
on storage.objects for select to anon, authenticated
using (bucket_id = 'market-product-images');

drop policy if exists "VIP artists can upload market product images" on storage.objects;
create policy "VIP artists can upload market product images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'market-product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and exists (
    select 1 from public.artist_profiles ap
    where ap.user_id = auth.uid() and ap.membership_type = 'vip'
  )
);

drop policy if exists "VIP artists can delete own market product images" on storage.objects;
create policy "VIP artists can delete own market product images"
on storage.objects for delete to authenticated
using (
  bucket_id = 'market-product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and exists (
    select 1 from public.artist_profiles ap
    where ap.user_id = auth.uid() and ap.membership_type = 'vip'
  )
);
