-- ============================================================
-- Listing photos and posting limits
-- ============================================================


-- ============================================================
-- Photo storage
-- The app re-encodes every photo as WebP on the server, which
-- also strips hidden data such as GPS location, so only WebP is
-- accepted. Files live under <member id>/<listing id>/.
-- ============================================================

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'listing-photos',
  'listing-photos',
  true,
  2097152,
  array['image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;


create policy "Members upload listing photos to their own folder"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'listing-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);


-- Needed so members can remove their own files.
create policy "Members can see their own listing photo files"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'listing-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);


create policy "Members delete their own listing photos"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'listing-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);


-- ============================================================
-- Listing image records may only point at the owner's own folder
-- for that listing.
-- ============================================================

drop policy "Listing owners can add images" on public.listing_images;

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
  and storage_path like
    (select auth.uid())::text || '/' || listing_id::text || '/%'
);


-- ============================================================
-- Column privileges
-- Members choose what they post, never ids, dates or status on
-- creation, and never which listing a photo belongs to after.
-- ============================================================

revoke insert, update on public.listings from authenticated;

grant insert (
  user_id,
  village_id,
  category_id,
  title,
  description,
  listing_type,
  exchange_type,
  quantity,
  location_label,
  price_cents,
  payment_methods,
  will_trade_for
) on public.listings to authenticated;

grant update (
  category_id,
  title,
  description,
  exchange_type,
  status,
  quantity,
  location_label,
  price_cents,
  payment_methods,
  will_trade_for
) on public.listings to authenticated;

revoke insert, update on public.listing_images from authenticated;

grant insert (listing_id, storage_path, alt_text, sort_order)
  on public.listing_images to authenticated;

grant update (alt_text, sort_order)
  on public.listing_images to authenticated;


-- ============================================================
-- Posting limits, enforced in the database so they can't be
-- skipped by calling the API directly.
-- ============================================================

create or replace function private.check_listing_limits()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (
    select count(*)
    from public.listings
    where user_id = new.user_id
      and created_at > now() - interval '1 day'
  ) >= 10 then
    raise exception 'You can post up to 10 listings a day. Try again tomorrow.'
      using errcode = 'P0001';
  end if;

  if (
    select count(*)
    from public.listings
    where user_id = new.user_id
      and status in ('active', 'reserved')
  ) >= 30 then
    raise exception 'You can have up to 30 open listings. Mark some as done first.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

revoke all on function private.check_listing_limits() from public;

create trigger listings_check_limits
before insert on public.listings
for each row
execute function private.check_listing_limits();


create or replace function private.check_listing_image_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (
    select count(*)
    from public.listing_images
    where listing_id = new.listing_id
  ) >= 4 then
    raise exception 'A listing can have up to 4 photos.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

revoke all on function private.check_listing_image_limit() from public;

create trigger listing_images_check_limit
before insert on public.listing_images
for each row
execute function private.check_listing_image_limit();
