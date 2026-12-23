"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth";
import {
  HIDDEN_CATEGORY_SLUGS,
  MAX_PHOTOS,
  PHOTO_BUCKET,
  isUuid,
  type ExchangeType,
  type ListingType,
  type PaymentMethod,
} from "@/lib/listings";
import { PhotoError, preparePhoto } from "@/lib/photos";
import { createClient } from "@/lib/supabase/server";

export type PostField =
  | "listingType"
  | "title"
  | "categoryId"
  | "description"
  | "exchangeType"
  | "price"
  | "willTradeFor"
  | "quantity"
  | "villageId"
  | "photos";

export type PostState = {
  status: "idle" | "error";
  message?: string;
  errors?: Partial<Record<PostField, string>>;
};

const LISTING_TYPES: ListingType[] = ["offer", "wanted"];
const EXCHANGE_TYPES: ExchangeType[] = ["sale", "free", "trade", "open"];
const PAYMENT_METHODS: PaymentMethod[] = ["cash", "e_transfer", "other"];

/** "4", "4.5", "$4.50" or "1,200" in dollars, to cents. */
function parsePrice(raw: string): number | null | "invalid" {
  const cleaned = raw.replace(/[$,\s]/g, "");

  if (!cleaned) return null;
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(cleaned)) return "invalid";

  return Math.round(Number(cleaned) * 100);
}

const text = (formData: FormData, name: string) =>
  String(formData.get(name) ?? "").trim();

export async function createListing(
  _previousState: PostState,
  formData: FormData
): Promise<PostState> {
  const user = await requireUser("/post");
  const supabase = await createClient();

  const listingType = text(formData, "listingType") as ListingType;
  const title = text(formData, "title");
  const categoryId = text(formData, "categoryId");
  const description = text(formData, "description");
  const exchangeType = text(formData, "exchangeType") as ExchangeType;
  const price = parsePrice(text(formData, "price"));
  const willTradeFor = text(formData, "willTradeFor");
  const quantity = text(formData, "quantity");
  const villageId = text(formData, "villageId");
  const paymentMethods = formData
    .getAll("paymentMethods")
    .map(String)
    .filter((m): m is PaymentMethod => PAYMENT_METHODS.includes(m as PaymentMethod));
  const photos = formData
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0);

  const errors: PostState["errors"] = {};
  const hasPrice = exchangeType === "sale" || exchangeType === "open";

  if (!LISTING_TYPES.includes(listingType)) {
    errors.listingType = "Choose whether you're offering or looking for something.";
  }
  if (title.length < 1 || title.length > 120) {
    errors.title = "Give it a title of up to 120 characters.";
  }
  if (description.length > 4000) {
    errors.description = "Keep the description under 4,000 characters.";
  }
  if (!EXCHANGE_TYPES.includes(exchangeType)) {
    errors.exchangeType = "Choose how you'd like to exchange it.";
  }
  if (price === "invalid" || (price !== null && price > 10_000_000)) {
    errors.price = "Enter a price in dollars, like 4 or 4.50.";
  } else if (exchangeType === "sale" && price === null) {
    errors.price = "Enter a price, or choose another way to exchange.";
  }
  if (willTradeFor.length > 300) {
    errors.willTradeFor = "Keep this under 300 characters.";
  } else if (exchangeType === "trade" && !willTradeFor) {
    errors.willTradeFor = "Say what you'd like to trade for.";
  }
  if (quantity.length > 60) {
    errors.quantity = "Keep this under 60 characters.";
  }
  if (photos.length > MAX_PHOTOS) {
    errors.photos = `Add up to ${MAX_PHOTOS} photos.`;
  }

  // Only real, postable categories and active villages.
  const [categories, villages] = await Promise.all([
    supabase.from("categories").select("id, slug"),
    supabase.from("villages").select("id"),
  ]);
  const category = categories.data?.find((c) => c.id === categoryId);

  if (!isUuid(categoryId) || !category || HIDDEN_CATEGORY_SLUGS.has(category.slug)) {
    errors.categoryId = "Choose a category.";
  }
  if (!isUuid(villageId) || !villages.data?.some((v) => v.id === villageId)) {
    errors.villageId = "Choose your community.";
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Check the highlighted fields.",
      errors,
    };
  }

  // Process photos before saving anything, so a bad one stops the post.
  let prepared: Buffer[];

  try {
    prepared = await Promise.all(photos.map(preparePhoto));
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof PhotoError
          ? error.message
          : "We couldn't process the photos. Try different ones.",
      errors: { photos: "Check your photos." },
    };
  }

  const { data: listing, error: insertError } = await supabase
    .from("listings")
    .insert({
      user_id: user.id,
      village_id: villageId,
      category_id: categoryId,
      title,
      description: description || null,
      listing_type: listingType,
      exchange_type: exchangeType,
      price_cents: hasPrice && typeof price === "number" ? price : null,
      payment_methods: hasPrice && typeof price === "number" ? paymentMethods : [],
      will_trade_for:
        exchangeType === "trade" || exchangeType === "open"
          ? willTradeFor || null
          : null,
      quantity: quantity || null,
    })
    .select("id")
    .single();

  if (insertError || !listing) {
    console.error("Listing insert failed:", insertError?.code);

    return {
      status: "error",
      // Posting limits come from the database in plain language.
      message:
        insertError?.code === "P0001"
          ? insertError.message
          : "We couldn't post your listing. Please try again.",
    };
  }

  const uploaded: string[] = [];

  try {
    for (const [index, buffer] of prepared.entries()) {
      const path = `${user.id}/${listing.id}/${crypto.randomUUID()}.webp`;
      const { error } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(path, buffer, { contentType: "image/webp", upsert: false });

      if (error) throw error;
      uploaded.push(path);

      const { error: rowError } = await supabase.from("listing_images").insert({
        listing_id: listing.id,
        storage_path: path,
        alt_text: index === 0 ? title : `${title}, photo ${index + 1}`,
        sort_order: index,
      });

      if (rowError) throw rowError;
    }
  } catch (error) {
    console.error("Photo upload failed:", (error as { message?: string }).message);

    // Undo the half-finished post.
    if (uploaded.length) await supabase.storage.from(PHOTO_BUCKET).remove(uploaded);
    await supabase.from("listings").delete().eq("id", listing.id);

    return {
      status: "error",
      message: "We couldn't upload your photos. Please try again.",
    };
  }

  revalidatePath("/");
  revalidatePath("/browse");
  redirect(`/listings/${listing.id}?posted=1`);
}
