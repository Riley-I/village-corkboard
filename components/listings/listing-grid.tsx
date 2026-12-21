import { ListingCard } from "@/components/listings/listing-card";
import type { Listing } from "@/data/mock-listings";

type ListingGridProps = {
  listings: Listing[];
};

export function ListingGrid({ listings }: ListingGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}