import type { SupabaseClient } from "@supabase/supabase-js";

import type { CurrentUser } from "@/lib/auth";
import type { Database, Enums } from "@/types/database";

export type ListingType = Enums<"listing_type">;
export type ExchangeType = Enums<"exchange_type">;
export type PaymentMethod = Enums<"payment_method">;

export type ListingIcon =
  | "produce"
  | "plants"
  | "preserves"
  | "handmade"
  | "baking"
  | "eggs"
  | "honey";

/** Everything a listing card needs, for real and example listings alike. */
export type ListingCardData = {
  id: string;
  href?: string;
  title: string;
  description: string | null;
  listingType: ListingType;
  exchangeType: ExchangeType;
  priceCents: number | null;
  willTradeFor: string | null;
  photo: { url: string; alt: string } | null;
  icon: ListingIcon;
  place: string;
  /** Left out for signed-out visitors, who can't see records. */
  trust?: { vouchCount: number; isNew: boolean };
};

export const PHOTO_BUCKET = "listing-photos";
export const MAX_PHOTOS = 4;
export const PAGE_SIZE = 24;

/**
 * Not offered when posting. Selling raw milk or uninspected meat is
 * illegal in BC, so these stay hidden until there are clear rules.
 */
export const HIDDEN_CATEGORY_SLUGS = new Set(["dairy", "meat"]);

const CATEGORY_ICONS: Record<string, ListingIcon> = {
  "fruit-berries": "produce",
  vegetables: "produce",
  eggs: "eggs",
  "baked-goods": "baking",
  "honey-preserves": "preserves",
  "plants-seeds": "plants",
  "prepared-foods": "baking",
  "handmade-goods": "handmade",
};

export function iconForCategory(slug: string | null | undefined): ListingIcon {
  return (slug && CATEGORY_ICONS[slug]) || "produce";
}

export const EXCHANGE_LABELS: Record<ExchangeType, string> = {
  sale: "For sale",
  free: "Free",
  trade: "Trade",
  open: "Open to offers",
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash",
  e_transfer: "E-transfer",
  other: "Other",
};

export const priceFormatter = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
});

/** "$4.00 or trade for herbs", "Will trade for firewood" or "Free". */
export function listingTerms(listing: {
  exchangeType: ExchangeType;
  priceCents: number | null;
  willTradeFor: string | null;
}) {
  const price =
    listing.priceCents !== null
      ? priceFormatter.format(listing.priceCents / 100)
      : null;
  const trade = listing.willTradeFor
    ? `${price ? "or" : "Will"} trade for ${listing.willTradeFor}`
    : null;
  const terms = [price, trade].filter(Boolean).join(" ");

  return terms || (listing.exchangeType === "free" ? "Free" : "");
}

export function photoUrl(path: string) {
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}/${encoded}`;
}

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

type Client = SupabaseClient<Database>;

const CARD_SELECT = `
  id, user_id, title, description, listing_type, exchange_type,
  price_cents, will_trade_for, created_at,
  village:villages(name),
  category:categories(slug),
  images:listing_images(storage_path, alt_text, sort_order)
` as const;

export type ListingFilters = {
  villageId?: string;
  categoryId?: string;
  listingType?: ListingType;
  search?: string;
  page?: number;
  pageSize?: number;
};

/** Letters, numbers, spaces, apostrophes and hyphens only. */
export function cleanSearch(value: unknown) {
  return String(value ?? "")
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

/** Active listings, newest first, shaped for cards. */
export async function fetchListingCards(
  supabase: Client,
  user: CurrentUser | null,
  filters: ListingFilters = {}
) {
  const pageSize = filters.pageSize ?? PAGE_SIZE;
  const page = Math.max(1, filters.page ?? 1);

  let query = supabase
    .from("listings")
    .select(CARD_SELECT, { count: "exact" })
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (filters.villageId) query = query.eq("village_id", filters.villageId);
  if (filters.categoryId) query = query.eq("category_id", filters.categoryId);
  if (filters.listingType) query = query.eq("listing_type", filters.listingType);

  const search = cleanSearch(filters.search);

  if (search) {
    query = query.or(
      `title.ilike."%${search}%",description.ilike."%${search}%"`
    );
  }

  const { data, count, error } = await query;

  if (error) {
    console.error("Listings query failed:", error.code);
    return { cards: [] as ListingCardData[], total: 0, failed: true };
  }

  const trust = await fetchTrust(
    supabase,
    user,
    data.map((row) => row.user_id)
  );

  const cards = data.map((row): ListingCardData => {
    const image = [...row.images].sort((a, b) => a.sort_order - b.sort_order)[0];

    return {
      id: row.id,
      href: `/listings/${row.id}`,
      title: row.title,
      description: row.description,
      listingType: row.listing_type,
      exchangeType: row.exchange_type,
      priceCents: row.price_cents,
      willTradeFor: row.will_trade_for,
      photo: image
        ? { url: photoUrl(image.storage_path), alt: image.alt_text ?? "" }
        : null,
      icon: iconForCategory(row.category?.slug),
      place: row.village?.name ?? "",
      trust: trust.get(row.user_id),
    };
  });

  return { cards, total: count ?? cards.length, failed: false };
}

export type TrustSummary = {
  vouchCount: number;
  isNew: boolean;
  exchangeCount: number;
  neighbourCount: number;
  isContactVerified: boolean;
  memberSince: string;
  thankYous: { asDescribed: number; onTime: number; friendly: number };
};

/** Good Neighbour Records, for signed-in members only. */
export async function fetchTrustRecords(
  supabase: Client,
  user: CurrentUser | null,
  profileIds: string[]
) {
  const records = new Map<string, TrustSummary>();
  const ids = [...new Set(profileIds)];

  if (!user || ids.length === 0) {
    return records;
  }

  const { data, error } = await supabase.rpc("good_neighbour_records", {
    p_profile_ids: ids,
  });

  if (error) {
    console.error("Good Neighbour Records failed:", error.code);
    return records;
  }

  for (const row of data) {
    records.set(row.profile_id, {
      vouchCount: Number(row.vouch_count),
      isNew: row.is_new,
      exchangeCount: Number(row.exchange_count),
      neighbourCount: Number(row.neighbour_count),
      isContactVerified: row.is_contact_verified,
      memberSince: row.member_since,
      thankYous: {
        asDescribed: Number(row.as_described_count),
        onTime: Number(row.on_time_count),
        friendly: Number(row.friendly_count),
      },
    });
  }

  return records;
}

async function fetchTrust(
  supabase: Client,
  user: CurrentUser | null,
  profileIds: string[]
) {
  const records = await fetchTrustRecords(supabase, user, profileIds);
  const trust = new Map<string, { vouchCount: number; isNew: boolean }>();

  for (const [id, record] of records) {
    trust.set(id, { vouchCount: record.vouchCount, isNew: record.isNew });
  }

  return trust;
}

/** The signed-in member's name and home village, if they've set them. */
export async function fetchOwnProfile(supabase: Client, user: CurrentUser) {
  const { data } = await supabase
    .from("profiles")
    .select("display_name, home_village_id, village:villages(slug)")
    .eq("id", user.id)
    .maybeSingle();

  return data;
}
