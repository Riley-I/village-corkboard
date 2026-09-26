import {
  ArrowRight,
  MapPin,
  Search,
  Sprout,
} from "lucide-react";

import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteHeader } from "@/components/layout/site-header";
import { ListingGrid } from "@/components/listings/listing-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mockListings } from "@/data/mock-listings";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background pb-24 md:pb-8">
      <SiteHeader />

      <main>
        <section className="mx-auto max-w-6xl px-5 pb-8 pt-10 md:px-8 md:pb-10 md:pt-14">
          <div className="max-w-2xl">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-garden">
              <Sprout className="size-4" />
              Good food, closer to home.
            </p>

            <h1 className="max-w-xl text-4xl font-semibold leading-[1.05] tracking-tight text-soil sm:text-5xl md:text-[3.5rem]">
              See what&apos;s growing nearby.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground md:text-lg">
              Share what you grow, find what your neighbours have, and keep good
              food moving through your community.
            </p>
          </div>

          <div className="mt-7 flex max-w-2xl flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />

              <Input
                className="h-12 bg-paper pl-11"
                placeholder="Search food nearby..."
                aria-label="Search food nearby"
              />
            </div>

            <Button className="h-12 px-5">
              Explore nearby
              <ArrowRight />
            </Button>
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin
              className="size-4 text-garden"
              aria-hidden="true"
            />

            <span>Your community</span>

            <span aria-hidden="true">·</span>

            <span>Within 15 km</span>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-12 md:px-8">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-sm font-semibold uppercase tracking-wide text-garden">
                What&apos;s nearby
              </p>

              <h2 className="text-3xl font-semibold tracking-tight">
                Fresh around you
              </h2>
            </div>

            <a
              href="/explore"
              className="hidden text-sm font-semibold text-garden hover:underline sm:block"
            >
              View all
            </a>
          </div>

          <ListingGrid listings={mockListings} />
        </section>
      </main>

      <MobileNav />
    </div>
  );
}