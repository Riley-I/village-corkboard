import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SignInForm } from "@/app/sign-in/sign-in-form";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteHeader } from "@/components/layout/site-header";
import { getCurrentUser } from "@/lib/auth";
import { safePath } from "@/lib/safe-path";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function SignInPage({
  searchParams,
}: PageProps<"/sign-in">) {
  const { next, error } = await searchParams;
  const returnTo = safePath(next);

  if (await getCurrentUser()) {
    redirect(returnTo);
  }

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-8">
      <SiteHeader />

      <main className="mx-auto max-w-md px-5 py-10 md:py-16">
        <h1 className="text-4xl font-semibold tracking-tight">
          Sign in or join
        </h1>

        <p className="mt-3 leading-7 text-muted-foreground">
          Enter your email and we&apos;ll send you a link. There&apos;s no
          password to remember, and new neighbours can join the same way.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-lg border border-destructive/40 bg-paper p-4 text-sm leading-6"
          >
            That sign-in link didn&apos;t work. It may have expired, been used
            already or been opened in a different browser. Request a new one
            below.
          </p>
        )}

        <div className="mt-8 rounded-xl border bg-card p-6 shadow-sm">
          <SignInForm next={returnTo} />
        </div>
      </main>

      <MobileNav current="profile" />
    </div>
  );
}
