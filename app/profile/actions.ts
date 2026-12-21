"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type ProfileState = {
  status: "idle" | "saved" | "error";
  message?: string;
  nameError?: string;
  values?: { displayName: string; villageId: string };
};

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function updateProfile(
  _previousState: ProfileState,
  formData: FormData
): Promise<ProfileState> {
  const user = await requireUser("/profile");

  const displayName = String(formData.get("displayName") ?? "").trim();
  const villageId = String(formData.get("villageId") ?? "");
  const values = { displayName, villageId };

  if (displayName.length < 1 || displayName.length > 60) {
    return {
      status: "error",
      nameError: "Enter a name between 1 and 60 characters.",
      values,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName,
      home_village_id: UUID.test(villageId) ? villageId : null,
    })
    .eq("id", user.id)
    .select("id");

  if (error || data.length === 0) {
    console.error("Profile update failed:", error?.code ?? "no row");

    return {
      status: "error",
      message: "We couldn't save your profile. Please try again.",
      values,
    };
  }

  revalidatePath("/profile");

  return { status: "saved", message: "Profile saved.", values };
}
