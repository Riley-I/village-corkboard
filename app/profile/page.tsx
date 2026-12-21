import type { Metadata } from "next";

import { ProfileForm } from "@/app/profile/profile-form";
import { signOut } from "@/app/sign-in/actions";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Your profile",
};

export default async function ProfilePage() {
  const user = await requireUser("/profile");
  const supabase = await createClient();

  const [profile, villages] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, home_village_id")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("villages").select("id, name, province").order("name"),
  ]);

  const loadFailed = profile.error || villages.error || !profile.data;
  const isNew = !loadFailed && !profile.data?.display_name;

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <SiteHeader current="profile" />

      <main className="mx-auto max-w-md px-4 py-8 md:py-16">
        <h1 className="text-[1.75rem] font-bold leading-[1.15] md:text-[2.5rem]">
          {isNew ? "Welcome, neighbour" : "Your profile"}
        </h1>

        <p className="mt-3 leading-6 text-muted-foreground">
          {isNew
            ? "Tell people who you are and where you're from."
            : "This is how you appear to signed-in neighbours."}
        </p>

        <div className="mt-6 rounded-xl border-2 border-garden/15 bg-card p-4 md:p-6">
          {loadFailed ? (
            <p role="alert" className="leading-7">
              We couldn&apos;t load your profile. Please refresh the page.
            </p>
          ) : (
            <ProfileForm
              displayName={profile.data?.display_name ?? ""}
              villageId={profile.data?.home_village_id ?? ""}
              villages={villages.data ?? []}
            />
          )}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="min-w-0 text-sm text-muted-foreground">
            Signed in as{" "}
            <span className="break-words text-foreground">{user.email}</span>
            <br />
            Only you can see your email.
          </p>

          <form action={signOut}>
            <Button type="submit" variant="outline" size="lg">
              Sign out
            </Button>
          </form>
        </div>
      </main>

      <SiteFooter />
      <MobileNav current="profile" />
    </div>
  );
}
