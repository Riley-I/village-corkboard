-- ============================================================
-- Village Food Trade
-- Initial database schema
-- ============================================================


-- ============================================================
-- Extensions
-- ============================================================

create extension if not exists pgcrypto;


-- ============================================================
-- Enums
-- ============================================================

create type public.listing_type as enum (
  'offer',
  'wanted'
);

create type public.exchange_type as enum (
  'free',
  'trade',
  'sale',
  'open'
);

create type public.listing_status as enum (
  'active',
  'reserved',
  'completed',
  'expired'
);


-- ============================================================
-- Villages
-- Represents a local Village community.
-- ============================================================

create table public.villages (
  id uuid primary key default gen_random_uuid(),

  name text not null,
  slug text not null unique,

  province text,
  country_code text not null default 'CA',

  latitude double precision,
  longitude double precision,

  is_active boolean not null default true,

  created_at timestamptz not null default now()
);


-- ============================================================
-- Profiles
-- Public-facing profile information for authenticated users.
--
-- Sensitive authentication information remains in auth.users.
-- ============================================================

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,

  display_name text,
  avatar_url text,
  bio text,

  home_village_id uuid references public.villages(id)
    on delete set null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- ============================================================
-- Categories
-- ============================================================

create table public.categories (
  id uuid primary key default gen_random_uuid(),

  name text not null unique,
  slug text not null unique,

  created_at timestamptz not null default now()
);


-- ============================================================
-- Listings
-- Core marketplace/exchange content.
-- ============================================================

create table public.listings (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null references public.profiles(id)
    on delete cascade,

  village_id uuid not null references public.villages(id)
    on delete restrict,

  category_id uuid references public.categories(id)
    on delete set null,

  title text not null,
  description text,

  listing_type public.listing_type not null,
  exchange_type public.exchange_type not null,
  status public.listing_status not null default 'active',

  quantity text,

  -- Optional public-facing approximate location label.
  -- Example: "Rossland", "Warfield", "South Castlegar".
  location_label text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  expires_at timestamptz
);


-- ============================================================
-- Listing Images
-- Actual image files will live in Supabase Storage.
-- ============================================================

create table public.listing_images (
  id uuid primary key default gen_random_uuid(),

  listing_id uuid not null references public.listings(id)
    on delete cascade,

  storage_path text not null,

  alt_text text,

  sort_order integer not null default 0,

  created_at timestamptz not null default now()
);


-- ============================================================
-- Indexes
-- ============================================================

create index listings_user_id_idx
  on public.listings(user_id);

create index listings_village_id_idx
  on public.listings(village_id);

create index listings_category_id_idx
  on public.listings(category_id);

create index listings_status_idx
  on public.listings(status);

create index listings_created_at_idx
  on public.listings(created_at desc);

create index listing_images_listing_id_idx
  on public.listing_images(listing_id);


-- ============================================================
-- updated_at helper
-- ============================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();


create trigger listings_set_updated_at
before update on public.listings
for each row
execute function public.set_updated_at();


-- ============================================================
-- Automatically create a profile when someone signs up
-- ============================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      ''
    )
  );

  return new;
end;
$$;


create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();


-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.villages enable row level security;
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.listings enable row level security;
alter table public.listing_images enable row level security;


-- ============================================================
-- Villages policies
-- Anyone can read active villages.
-- ============================================================

create policy "Active villages are publicly readable"
on public.villages
for select
using (is_active = true);


-- ============================================================
-- Categories policies
-- Categories are public reference data.
-- ============================================================

create policy "Categories are publicly readable"
on public.categories
for select
using (true);


-- ============================================================
-- Profile policies
-- Public profiles can be viewed by anyone.
-- Users can only change their own profile.
-- ============================================================

create policy "Profiles are publicly readable"
on public.profiles
for select
using (true);


create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);


-- ============================================================
-- Listing policies
-- Anyone can view active listings.
-- Authenticated users control their own listings.
-- ============================================================

create policy "Active listings are publicly readable"
on public.listings
for select
using (status = 'active');


create policy "Users can create their own listings"
on public.listings
for insert
to authenticated
with check ((select auth.uid()) = user_id);


create policy "Users can update their own listings"
on public.listings
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);


create policy "Users can delete their own listings"
on public.listings
for delete
to authenticated
using ((select auth.uid()) = user_id);


-- ============================================================
-- Listing image policies
-- Images belonging to active listings are publicly readable.
-- Only the listing owner can manage image records.
-- ============================================================

create policy "Images for active listings are publicly readable"
on public.listing_images
for select
using (
  exists (
    select 1
    from public.listings
    where listings.id = listing_images.listing_id
      and listings.status = 'active'
  )
);


create policy "Listing owners can add images"
on public.listing_images
for insert
to authenticated
with check (
  exists (
    select 1
    from public.listings
    where listings.id = listing_images.listing_id
      and listings.user_id = (select auth.uid())
  )
);


create policy "Listing owners can update images"
on public.listing_images
for update
to authenticated
using (
  exists (
    select 1
    from public.listings
    where listings.id = listing_images.listing_id
      and listings.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.listings
    where listings.id = listing_images.listing_id
      and listings.user_id = (select auth.uid())
  )
);


create policy "Listing owners can delete images"
on public.listing_images
for delete
to authenticated
using (
  exists (
    select 1
    from public.listings
    where listings.id = listing_images.listing_id
      and listings.user_id = (select auth.uid())
  )
);