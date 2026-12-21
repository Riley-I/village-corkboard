import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { RETURN_TO_COOKIE } from "@/lib/return-to";
import { safePath } from "@/lib/safe-path";
import { createClient } from "@/lib/supabase/server";

// Where the emailed sign-in link lands.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");

  const cookieStore = await cookies();
  const returnTo = safePath(cookieStore.get(RETURN_TO_COOKIE)?.value);

  const supabase = await createClient();
  let userId: string | undefined;

  if (code) {
    const { data } = await supabase.auth.exchangeCodeForSession(code);
    userId = data.user?.id;
  } else if (tokenHash) {
    const { data } = await supabase.auth.verifyOtp({
      type: "email",
      token_hash: tokenHash,
    });
    userId = data.user?.id;
  }

  if (!userId) {
    redirect(`/sign-in?error=link&next=${encodeURIComponent(returnTo)}`);
  }

  cookieStore.delete(RETURN_TO_COOKIE);

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", userId)
    .maybeSingle();

  // New neighbours set up their profile first.
  redirect(profile?.display_name ? returnTo : "/profile");
}
