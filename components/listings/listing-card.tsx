import { Heart, HeartHandshake, MapPin, Sprout } from "lucide-react";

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

  const typeLabel = isWanted ? "Looking for" : "Offering";

  const exchangeLabel = exchangeLabels[listing.exchangeType];

  const terms = [
    listing.priceCents !== undefined &&
      priceFormatter.format(listing.priceCents / 100),
    listing.willTradeFor && `Will trade for ${listing.willTradeFor}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="group overflow-hidden rounded-xl border bg-card shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      <div
        className={`flex aspect-[3/2] items-center justify-center text-6xl ${
          isWanted ? "bg-harvest/20" : "bg-sage/20"
        }`}
      >
        <span
          className="transition-transform duration-200 group-hover:scale-105"
          aria-hidden="true"
        >
          {listing.emoji}
        </span>
      </div>

      <div className="p-5">
        <div className="mb-3 flex flex-wrap gap-2">
          <Badge
            className={
              isWanted
                ? "border-0 bg-harvest/30 text-soil"
                : "border-0 bg-sage/30 text-garden"
            }
          >
            {typeLabel.toUpperCase()}
          </Badge>

          <Badge variant="outline">
            {exchangeLabel.toUpperCase()}
          </Badge>
        </div>

        <div className="flex items-start justify-between gap-4">
          <h3 className="text-xl font-semibold leading-tight">
            {listing.title}
          </h3>

          <button
            type="button"
            className="shrink-0 rounded-full p-1 text-muted-foreground transition-colors hover:bg-tomato/10 hover:text-tomato focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Save ${listing.title}`}
          >
            <Heart className="size-5" />
          </button>
        </div>

        <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-muted-foreground">
          {listing.description}
        </p>

        {terms && <p className="mt-3 text-sm font-semibold">{terms}</p>}

        <div className="mt-4 space-y-2 border-t pt-4 text-sm font-medium">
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

          <p className="flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="size-4" aria-hidden="true" />
            {listing.distance} km away
          </p>
        </div>
      </div>
    </article>
  );
}