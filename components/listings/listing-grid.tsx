import { ListingCard } from "@/components/listings/listing-card";
import type { ListingCardData } from "@/lib/listings";

type ListingGridProps = {
  listings: ListingCardData[];
};

export function ListingGrid({ listings }: ListingGridProps) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing) => (
        <li key={listing.id} className="flex">
          <div className="flex w-full [&>article]:w-full">
            <ListingCard listing={listing} />
          </div>
        </li>
      ))}
    </ul>
  );
}
