import type { Metadata } from "next";
import Link from "next/link";

import { PostForm } from "@/app/post/post-form";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { HIDDEN_CATEGORY_SLUGS, fetchOwnProfile } from "@/lib/listings";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Post a listing",
};

export default async function PostPage() {
  const user = await requireUser("/post");
  const supabase = await createClient();

  const [profile, categories, villages] = await Promise.all([
    fetchOwnProfile(supabase, user),
    supabase.from("categories").select("id, name, slug").order("name"),
    supabase.from("villages").select("id, name").order("name"),
  ]);

  const needsProfile = !profile?.display_name || !profile.home_village_id;
  const loadFailed = categories.error || villages.error;

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <SiteHeader current="post" />

      <main className="mx-auto max-w-xl px-4 py-8 md:py-12">
        <h1 className="text-[1.75rem] font-bold leading-[1.15] md:text-[2.5rem]">
          Post a listing
        </h1>
        <p className="mt-3 leading-6 text-muted-foreground">
          Share something you&apos;ve grown or made, or ask for something
          you&apos;re looking for.
        </p>

        <div className="mt-6 rounded-xl border-2 border-garden/15 bg-card p-4 md:p-6">
          {loadFailed ? (
            <p role="alert">We couldn&apos;t load the form. Please refresh the page.</p>
          ) : needsProfile ? (
            <div>
              <p className="leading-6">
                Before you post, add your name and home community to your
                profile, so neighbours know who they&apos;re dealing with.
              </p>
              <Link href="/profile" className={`${buttonVariants({ size: "lg" })} mt-5`}>
                Finish your profile
              </Link>
            </div>
          ) : (
            <PostForm
              categories={(categories.data ?? []).filter((c) => !HIDDEN_CATEGORY_SLUGS.has(c.slug))}
              villages={villages.data ?? []}
              homeVillageId={profile.home_village_id ?? ""}
            />
          )}
        </div>
      </main>

      <SiteFooter />
      <MobileNav current="post" />
    </div>
  );
}
