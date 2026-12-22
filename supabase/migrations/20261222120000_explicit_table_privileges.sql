-- ============================================================
-- Explicit privileges for the original tables
--
-- Newer Supabase projects no longer give the anon and
-- authenticated roles access to new tables automatically. Start
-- these tables from nothing and allow only what their Row Level
-- Security policies are written for, so every project behaves the
-- same whatever its defaults.
-- ============================================================

revoke all on
  public.villages,
  public.categories,
  public.listings,
  public.listing_images
from anon, authenticated;

grant all on
  public.villages,
  public.categories,
  public.listings,
  public.listing_images,
  public.profiles
to service_role;

-- Anyone may browse villages, categories and active listings.
-- The policies decide which rows each person sees.
grant select on
  public.villages,
  public.categories,
  public.listings,
  public.listing_images
to anon, authenticated;

-- Signed-in members manage their own listings and photos.
-- The policies limit this to rows they own.
grant insert, update, delete on
  public.listings,
  public.listing_images
to authenticated;
