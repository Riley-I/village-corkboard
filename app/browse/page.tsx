import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";

import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ListingGrid } from "@/components/listings/listing-grid";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCurrentUser } from "@/lib/auth";
import {
  PAGE_SIZE,
  cleanSearch,
  fetchListingCards,
  fetchOwnProfile,
  type ListingType,
} from "@/lib/listings";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Browse",
};

const selectClass =
  "h-12 w-full rounded-xl border border-input bg-paper px-4 text-base";

const one = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export default async function BrowsePage({ searchParams }: PageProps<"/browse">) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const supabase = await createClient();

  const [villages, categories, profile] = await Promise.all([
    supabase.from("villages").select("id, name, slug").order("name"),
    supabase.from("categories").select("id, name, slug").order("name"),
    user ? fetchOwnProfile(supabase, user) : Promise.resolve(null),
  ]);

  const search = cleanSearch(one(params.q));
  const typeParam = one(params.type);
  const listingType: ListingType | undefined =
    typeParam === "offer" || typeParam === "wanted" ? typeParam : undefined;
  const categorySlug = one(params.category) ?? "";
  const category = categories.data?.find((c) => c.slug === categorySlug);

  // Members start in their own community; "all" shows everywhere.
  const villageParam = one(params.village) ?? profile?.village?.slug ?? "all";
  const village = villages.data?.find((v) => v.slug === villageParam);
  const page = Math.max(1, Math.min(100, Number(one(params.page)) || 1));

  const { cards, total, failed } = await fetchListingCards(supabase, user, {
    villageId: village?.id,
    categoryId: category?.id,
    listingType,
    search,
    page,
  });

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(search || category || listingType);
  const pageHref = (n: number) => {
    const next = new URLSearchParams();
    if (search) next.set("q", search);
    next.set("village", village?.slug ?? "all");
    if (category) next.set("category", category.slug);
    if (listingType) next.set("type", listingType);
    if (n > 1) next.set("page", String(n));
    return `/browse?${next}`;
  };

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <SiteHeader current="browse" />

      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <h1 className="text-[1.75rem] font-bold leading-[1.15] md:text-[2.5rem]">
          Browse the board
        </h1>

        <form
          action="/browse"
          role="search"
          aria-label="Filter listings"
          className="mt-6 grid gap-3 rounded-xl border-2 border-garden/15 bg-paper p-4 md:grid-cols-[2fr_1fr_1fr_1fr_auto] md:items-end"
        >
          <div className="relative">
            <label htmlFor="q" className="mb-2 block text-sm font-semibold">Search</label>
            <Search className="pointer-events-none absolute bottom-3.5 left-4 size-5 text-muted-foreground" aria-hidden="true" />
            <Input id="q" name="q" type="search" defaultValue={search} placeholder="Eggs, seedlings, honey…" className="h-12 bg-paper pl-11" />
          </div>

          <div>
            <label htmlFor="village" className="mb-2 block text-sm font-semibold">Community</label>
            <select id="village" name="village" defaultValue={village?.slug ?? "all"} className={selectClass}>
              <option value="all">All communities</option>
              {villages.data?.map((v) => (
                <option key={v.id} value={v.slug}>{v.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="category" className="mb-2 block text-sm font-semibold">Category</label>
            <select id="category" name="category" defaultValue={category?.slug ?? ""} className={selectClass}>
              <option value="">All categories</option>
              {categories.data?.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="type" className="mb-2 block text-sm font-semibold">Showing</label>
            <select id="type" name="type" defaultValue={listingType ?? ""} className={selectClass}>
              <option value="">Everything</option>
              <option value="offer">Offered</option>
              <option value="wanted">Wanted</option>
            </select>
          </div>

          <Button type="submit" size="lg">Search</Button>
        </form>

        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
          <p role="status" className="font-mono text-sm text-muted-foreground">
            {failed
              ? "We couldn't load listings. Please refresh the page."
              : `${total} ${total === 1 ? "listing" : "listings"}${village ? ` in ${village.name}` : ""}`}
          </p>
          {(filtered || village) && (
            <Link href="/browse?village=all" className="inline-flex min-h-11 items-center text-sm font-semibold text-garden underline-offset-4 hover:underline">
              Clear filters
            </Link>
          )}
        </div>

        {cards.length > 0 ? (
          <div className="mt-4">
            <ListingGrid listings={cards} />
          </div>
        ) : (
          !failed && (
            <div className="mt-6 flex flex-col items-center rounded-xl border-2 border-dashed border-garden/20 bg-paper px-4 py-12 text-center">
              <Image src="/brand/mark.webp" alt="" width={72} height={72} className="size-18" />
              <h2 className="mt-4 text-[1.375rem] font-bold leading-[1.25]">
                {filtered ? "Nothing matches yet" : "The board is empty here, for now"}
              </h2>
              <p className="mt-2 max-w-md leading-6 text-muted-foreground">
                {filtered
                  ? "Try a different search, or look in all communities."
                  : "Be the first to share something you've grown or made."}
              </p>
              <Link href="/post" className={`${buttonVariants({ size: "lg" })} mt-5`}>
                Post a listing
              </Link>
            </div>
          )
        )}

        {pages > 1 && (
          <nav aria-label="Pages" className="mt-8 flex items-center justify-between gap-4">
            {page > 1 ? (
              <Link href={pageHref(page - 1)} className={buttonVariants({ variant: "outline" })}>Newer</Link>
            ) : <span />}
            <span className="font-mono text-sm text-muted-foreground">Page {page} of {pages}</span>
            {page < pages ? (
              <Link href={pageHref(page + 1)} className={buttonVariants({ variant: "outline" })}>Older</Link>
            ) : <span />}
          </nav>
        )}
      </main>

      <SiteFooter />
      <MobileNav current="browse" />
    </div>
  );
}
