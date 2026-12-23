import { HeartHandshake, MapPin, Sprout } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
  EXCHANGE_LABELS,
  listingTerms,
  type ExchangeType,
  type ListingCardData,
} from "@/lib/listings";

// Each label always has text, so colour is never the only signal.
const exchangeChipClass: Record<ExchangeType, string> = {
  free: "border-0 bg-harvest text-garden",
  trade: "border-0 bg-lavender text-garden",
  sale: "border-garden/30 bg-paper text-garden",
  open: "border-garden/30 bg-paper text-garden",
};

type ListingCardProps = {
  listing: ListingCardData;
};

export function ListingCard({ listing }: ListingCardProps) {
  const isWanted = listing.listingType === "wanted";
  const terms = listingTerms(listing);

  return (
    <article className="relative flex flex-col overflow-hidden rounded-xl border-2 border-garden/15 bg-card transition-colors hover:border-garden/40 has-[a:focus-visible]:border-garden">
      <div
        className={`relative flex aspect-[3/2] items-center justify-center ${
          isWanted ? "bg-muted" : "bg-sage/25"
        }`}
      >
        {listing.photo ? (
          <Image
            src={listing.photo.url}
            alt={listing.photo.alt}
            fill
            unoptimized
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <Image
            src={`/brand/icon-${listing.icon}.svg`}
            alt=""
            width={96}
            height={96}
            className="size-20 sm:size-24"
          />
        )}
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

          <Badge variant="outline" className={exchangeChipClass[listing.exchangeType]}>
            {EXCHANGE_LABELS[listing.exchangeType]}
          </Badge>
        </div>

        <h3 className="text-lg font-bold leading-[1.3] md:text-xl">
          {listing.href ? (
            // The whole card is clickable through this link.
            <Link
              href={listing.href}
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            >
              {listing.title}
            </Link>
          ) : (
            listing.title
          )}
        </h3>

        {listing.description && (
          <p className="mt-1 line-clamp-2 text-base leading-6 text-muted-foreground">
            {listing.description}
          </p>
        )}

        {terms && <p className="mt-3 font-mono text-base">{terms}</p>}

        <div className="mt-auto space-y-2 pt-4 text-sm font-medium">
          <div className="border-t border-garden/10 pt-4">
            {listing.trust ? (
              <p className="flex items-center gap-1.5 text-garden">
                {listing.trust.isNew && listing.trust.vouchCount === 0 ? (
                  <>
                    <Sprout className="size-4" aria-hidden="true" />
                    New here
                  </>
                ) : (
                  <>
                    <HeartHandshake className="size-4" aria-hidden="true" />
                    Vouched for by {listing.trust.vouchCount}{" "}
                    {listing.trust.vouchCount === 1 ? "neighbour" : "neighbours"}
                  </>
                )}
              </p>
            ) : null}

            <p className={`flex items-center gap-1.5 text-muted-foreground ${listing.trust ? "mt-2" : ""}`}>
              <MapPin className="size-4" aria-hidden="true" />
              <span className="font-mono">{listing.place}</span>
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
