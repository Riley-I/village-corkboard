import { Heart, HeartHandshake, MapPin, Sprout } from "lucide-react";
import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import type { Listing } from "@/data/mock-listings";

const exchangeLabels: Record<Listing["exchangeType"], string> = {
  free: "Free",
  trade: "Trade",
  sale: "For sale",
  open: "Open to offers",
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
    <article className="group flex flex-col overflow-hidden rounded-xl border-2 border-garden/15 bg-card transition-all duration-200 hover:-translate-y-1 hover:border-garden/30 hover:shadow-md">
      <div
        className={`flex aspect-[3/2] items-center justify-center ${
          isWanted ? "bg-harvest/25" : "bg-sage/25"
        }`}
      >
        <Image
          src={`/brand/icon-${listing.icon}.svg`}
          alt=""
          width={112}
          height={112}
          className="size-24 transition-transform duration-200 group-hover:scale-105 sm:size-28"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap gap-2 font-mono">
          <Badge
            className={
              isWanted
                ? "border-0 bg-harvest/60 text-soil"
                : "border-0 bg-secondary text-garden"
            }
          >
            {isWanted ? "LOOKING FOR" : "OFFERING"}
          </Badge>

          <Badge variant="outline" className="border-garden/20 bg-paper">
            {exchangeLabels[listing.exchangeType].toUpperCase()}
          </Badge>
        </div>

        <div className="flex items-start justify-between gap-4">
          <h3 className="text-xl font-bold leading-tight">{listing.title}</h3>

          <button
            type="button"
            className="shrink-0 rounded-lg p-1 text-muted-foreground transition-colors hover:bg-tomato/10 hover:text-tomato focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Save ${listing.title}`}
          >
            <Heart className="size-5" />
          </button>
        </div>

        <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-muted-foreground">
          {listing.description}
        </p>

        {terms && (
          <p className="mt-3 font-mono text-sm font-medium">{terms}</p>
        )}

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
