"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { PHOTO_BUCKET, isUuid } from "@/lib/listings";
import { createClient } from "@/lib/supabase/server";

const STATUSES = ["active", "completed"] as const;

/** Mark a listing done, or put it back on the board. Owners only. */
export async function setListingStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const user = await requireUser(`/listings/${id}`);

  if (!isUuid(id) || !STATUSES.includes(status as (typeof STATUSES)[number])) {
    redirect("/browse");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("listings")
    .update({ status: status as (typeof STATUSES)[number] })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) console.error("Status change failed:", error.code);

  revalidatePath("/");
  revalidatePath("/browse");
  revalidatePath(`/listings/${id}`);
}

/** Delete a listing and its photos. Owners only. */
export async function deleteListing(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const user = await requireUser(`/listings/${id}`);

  if (!isUuid(id)) redirect("/browse");

  const supabase = await createClient();
  const { data: images } = await supabase
    .from("listing_images")
    .select("storage_path, listing:listings!inner(user_id)")
    .eq("listing_id", id)
    .eq("listing.user_id", user.id);

  const { data: deleted, error } = await supabase
    .from("listings")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id");

  if (error || !deleted?.length) {
    console.error("Delete failed:", error?.code ?? "no row");
    redirect(`/listings/${id}`);
  }

  const paths = (images ?? []).map((image) => image.storage_path);
  if (paths.length) {
    const { error: storageError } = await supabase.storage.from(PHOTO_BUCKET).remove(paths);
    if (storageError) console.error("Photo cleanup failed:", storageError.message);
  }

  revalidatePath("/");
  revalidatePath("/browse");
  redirect("/browse?deleted=1");
}
