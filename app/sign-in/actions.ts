"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { RETURN_TO_COOKIE } from "@/lib/return-to";
import { safePath } from "@/lib/safe-path";
import { createClient } from "@/lib/supabase/server";

export type SignInState = {
  status: "idle" | "sent" | "error";
  email?: string;
  message?: string;
};

export async function sendSignInLink(
  _previousState: SignInState,
  formData: FormData
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      status: "error",
      email,
      message: "Enter a valid email address, like name@example.com.",
    };
  }

  const siteUrl = process.env.SITE_URL ?? (await headers()).get("origin");

  if (!siteUrl) {
    return {
      status: "error",
      email,
      message: "Something went wrong. Please try again.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: new URL("/auth/confirm", siteUrl).href },
  });

  // Sign-ups are switched off while the site is invite-only. Treat an
  // uninvited address like any other, so nobody can test who has an account.
  const notInvited =
    error?.code === "signup_disabled" || error?.code === "otp_disabled";

  if (error && !notInvited) {
    console.error("Sign-in email failed:", error.code ?? error.status);

    return {
      status: "error",
      email,
      message:
        error.status === 429
          ? "Too many sign-in emails were requested. Wait a few minutes and try again."
          : "We couldn't send the email. Please try again.",
    };
  }

  (await cookies()).set(RETURN_TO_COOKIE, safePath(formData.get("next")), {
    httpOnly: true,
    maxAge: 60 * 60,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  // The same message is shown whether or not the account already exists.
  return { status: "sent", email };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });

  redirect("/");
}
