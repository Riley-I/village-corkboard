import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Search,
} from "lucide-react";

import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteHeader } from "@/components/layout/site-header";
import { ListingGrid } from "@/components/listings/listing-grid";
import { GoodNeighbourSection } from "@/components/trust/good-neighbour-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mockListings } from "@/data/mock-listings";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background pb-24 md:pb-8">
      <SiteHeader current="home" />

      <main>
        <section className="relative mx-auto max-w-6xl px-5 pb-8 pt-10 md:px-8 md:pb-10 md:pt-14">
          <Image
            src="/brand/mark.webp"
            alt=""
            width={256}
            height={256}
            priority
            className="pointer-events-none absolute right-8 top-10 hidden w-56 -rotate-3 lg:block xl:w-64"
          />

          <div className="max-w-2xl">
            <p className="mb-3 font-mono text-sm font-medium uppercase tracking-[0.12em] text-plum">
              Grown, made and traded by your neighbours.
            </p>

            <h1 className="max-w-xl text-4xl font-bold leading-[1.05] text-soil sm:text-5xl md:text-[3.5rem]">
              See what&apos;s on the board nearby.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground md:text-lg">
              Buy, sell and trade local food, plants and handmade goods. Deal
              directly with people your community vouches for.
            </p>
          </div>

          <div className="mt-7 flex max-w-2xl flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />

              <Input
                className="h-12 rounded-xl bg-paper pl-11"
                placeholder="Search your village..."
                aria-label="Search your village"
              />
            </div>

            <Button className="h-12 px-5">
              Explore your village
              <ArrowRight />
            </Button>
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin
              className="size-4 text-garden"
              aria-hidden="true"
            />

            <span className="font-mono">Your village</span>

            <span aria-hidden="true">·</span>

            <span className="font-mono">Within 15 km</span>
          </div>
        </section>

        <GoodNeighbourSection />

        <section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="mb-1 font-mono text-sm font-medium uppercase tracking-[0.12em] text-plum">
                Your village
              </p>

              <h2 className="text-3xl font-bold">
                On the board
              </h2>
            </div>

            <Link
              href="/explore"
              className="hidden text-sm font-semibold text-garden hover:underline sm:block"
            >
              View all
            </Link>
          </div>

          <ListingGrid listings={mockListings} />
        </section>
      </main>

      <MobileNav current="home" />
    </div>
  );
}