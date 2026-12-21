import { Heart, HeartHandshake, MapPin, Sprout } from "lucide-react";
import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import type { Listing } from "@/data/mock-listings";

// Each label always has text, so colour is never the only signal.
const exchangeChips: Record<
  Listing["exchangeType"],
  { label: string; className: string }
> = {
  free: { label: "Free", className: "border-0 bg-harvest text-garden" },
  trade: { label: "Trade", className: "border-0 bg-lavender text-garden" },
  sale: {
    label: "For sale",
    className: "border-garden/30 bg-paper text-garden",
  },
  open: {
    label: "Open to offers",
    className: "border-garden/30 bg-paper text-garden",
  },
};

const priceFormatter = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
});

type ListingCardProps = {
  listing: Listing;
};

export function ListingCard({ listing }: ListingCardProps) {
  const isWanted = listing.type === "wanted";
  const exchange = exchangeChips[listing.exchangeType];

  const terms = [
    listing.priceCents !== undefined &&
      priceFormatter.format(listing.priceCents / 100),
    listing.willTradeFor &&
      `${listing.priceCents !== undefined ? "or" : "Will"} trade for ${
        listing.willTradeFor
      }`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border-2 border-garden/15 bg-card transition-colors hover:border-garden/40">
      <div
        className={`flex aspect-[3/2] items-center justify-center ${
          isWanted ? "bg-muted" : "bg-sage/25"
        }`}
      >
        <Image
          src={`/brand/icon-${listing.icon}.svg`}
          alt=""
          width={96}
          height={96}
          className="size-20 sm:size-24"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-3 flex flex-wrap gap-2 font-mono">
          <Badge
            variant="outline"
            className={
              isWanted
                ? "border-garden/30 bg-paper text-garden"
                : "border-0 bg-sage text-garden"
            }
          >
            {isWanted ? "Looking for" : "Offering"}
          </Badge>

          <Badge variant="outline" className={exchange.className}>
            {exchange.label}
          </Badge>
        </div>

        <div className="flex items-start justify-between gap-2">
          <h3 className="pt-1.5 text-lg font-bold leading-[1.3] md:text-xl">
            {listing.title}
          </h3>

          <button
            type="button"
            className="-mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-tomato/10 hover:text-destructive"
            aria-label={`Save ${listing.title}`}
          >
            <Heart className="size-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-1 line-clamp-2 min-h-12 text-base leading-6 text-muted-foreground">
          {listing.description}
        </p>

        {terms && <p className="mt-3 font-mono text-base">{terms}</p>}

        <div className="mt-auto space-y-2 pt-4 text-sm font-medium">
          <div className="border-t border-garden/10 pt-4">
            <p className="flex items-center gap-1.5 text-garden">
              {listing.isNewNeighbour ? (
                <>
                  <Sprout className="size-4" aria-hidden="true" />
                  New here
                </>
              ) : (
                <>
                  <HeartHandshake className="size-4" aria-hidden="true" />
                  Vouched for by {listing.vouchCount}{" "}
                  {listing.vouchCount === 1 ? "neighbour" : "neighbours"}
                </>
              )}
            </p>
          </div>

          <p className="flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="size-4" aria-hidden="true" />
            <span className="font-mono">{listing.distance} km away</span>
          </p>
        </div>
      </div>
    </article>
  );
}
