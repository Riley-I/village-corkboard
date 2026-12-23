import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ListingGrid } from "@/components/listings/listing-grid";
import { GoodNeighbourSection } from "@/components/trust/good-neighbour-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mockListings } from "@/data/mock-listings";
import { getCurrentUser } from "@/lib/auth";
import { fetchListingCards } from "@/lib/listings";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { cards } = await fetchListingCards(supabase, user, { pageSize: 6 });
  const showExamples = cards.length === 0;

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <SiteHeader current="home" />

      <main>
        <section className="relative mx-auto max-w-6xl px-4 pb-8 pt-8 md:px-8 md:pb-10 md:pt-14">
          <Image
            src="/brand/mark.webp"
            alt=""
            width={256}
            height={256}
            priority
            className="pointer-events-none absolute right-8 top-10 hidden w-52 lg:block xl:w-60"
          />

          <div className="max-w-2xl">
            <p className="mb-3 font-mono text-sm text-plum">
              Grown, made and traded by your neighbours.
            </p>

            <h1 className="max-w-xl text-[1.75rem] font-bold leading-[1.15] md:text-[2.5rem]">
              See what&apos;s on the board nearby.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-6 text-muted-foreground">
              Buy, sell and trade local food, plants and handmade goods. Deal
              directly with people your community vouches for.
            </p>
          </div>

          <form
            action="/browse"
            role="search"
            className="mt-7 flex max-w-2xl flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />

              <Input
                type="search"
                name="q"
                maxLength={80}
                className="h-12 rounded-xl bg-paper pl-11"
                placeholder="Eggs, seedlings, honey…"
                aria-label="Search the board"
              />
            </div>

            <Button type="submit" size="lg">
              Browse the board
              <ArrowRight />
            </Button>
          </form>
        </section>

        <GoodNeighbourSection />

        <section className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="mb-1 font-mono text-sm text-plum">
                {showExamples ? "Examples" : "Just posted"}
              </p>

              <h2 className="text-[1.375rem] font-bold leading-[1.25] md:text-[1.75rem]">
                On the board
              </h2>

              {showExamples && (
                <p className="mt-2 max-w-xl leading-6 text-muted-foreground">
                  These example listings show how the board works. Real listings
                  will appear here once neighbours start posting.
                </p>
              )}
            </div>

            <Link
              href="/browse"
              className="hidden min-h-11 items-center text-base font-semibold text-garden underline-offset-4 hover:underline sm:inline-flex"
            >
              View all
            </Link>
          </div>

          <ListingGrid listings={showExamples ? mockListings : cards} />
        </section>
      </main>

      <SiteFooter />
      <MobileNav current="home" />
    </div>
  );
}
