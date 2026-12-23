import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SignInForm } from "@/app/sign-in/sign-in-form";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteFooter } from "@/components/layout/site-footer";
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
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <SiteHeader />

      <main className="mx-auto max-w-md px-4 py-8 md:py-16">
        <h1 className="text-[1.75rem] font-bold leading-[1.15] md:text-[2.5rem]">
          Sign in or join
        </h1>

        <p className="mt-3 leading-6 text-muted-foreground">
          Enter your email and we&apos;ll send you a link. There&apos;s no
          password to remember, and new neighbours can join the same way.
        </p>

        {process.env.INVITE_ONLY === "true" && (
          <p className="mt-4 rounded-lg border-2 border-garden/15 bg-paper p-4 leading-6">
            Village Corkboard is invite-only while we test it. Use the email
            address your invitation was sent to.
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-lg border-2 border-destructive bg-paper p-4 text-base leading-6"
          >
            That sign-in link didn&apos;t work. It may have expired, been used
            already or been opened in a different browser. Request a new one
            below.
          </p>
        )}

        <div className="mt-6 rounded-xl border-2 border-garden/15 bg-card p-4 md:p-6">
          <SignInForm next={returnTo} />
        </div>

        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          We only use your email to sign you in, and nobody else can see it.{" "}
          <Link
            href="/privacy"
            className="font-semibold text-garden underline underline-offset-4"
          >
            Read our privacy page
          </Link>
          .
        </p>
      </main>

      <SiteFooter />
      <MobileNav current="profile" />
    </div>
  );
}
