import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import {
  BadgeCheck,
  CircleCheck,
  Handshake,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Sprout,
} from "lucide-react";

import { deleteListing, setListingStatus } from "@/app/listings/[id]/actions";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import {
  EXCHANGE_LABELS,
  PAYMENT_LABELS,
  fetchTrustRecords,
  iconForCategory,
  isUuid,
  listingTerms,
  photoUrl,
} from "@/lib/listings";
import { createClient } from "@/lib/supabase/server";

const getListing = cache(async (id: string) => {
  if (!isUuid(id)) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("listings")
    .select(`
      id, user_id, title, description, listing_type, exchange_type, status,
      price_cents, payment_methods, will_trade_for, quantity, created_at,
      village:villages(name),
      category:categories(name, slug),
      images:listing_images(storage_path, alt_text, sort_order)
    `)
    .eq("id", id)
    .maybeSingle();

  return data;
});

export async function generateMetadata({ params }: PageProps<"/listings/[id]">): Promise<Metadata> {
  const listing = await getListing((await params).id);
  return { title: listing?.title ?? "Listing not found" };
}

const dateFormatter = new Intl.DateTimeFormat("en-CA", { month: "long", day: "numeric", year: "numeric" });
const monthFormatter = new Intl.DateTimeFormat("en-CA", { month: "long", year: "numeric" });

export default async function ListingPage({ params, searchParams }: PageProps<"/listings/[id]">) {
  const { id } = await params;
  const { posted } = await searchParams;
  const listing = await getListing(id);

  if (!listing) notFound();

  const user = await getCurrentUser();
  const isOwner = user?.id === listing.user_id;
  const supabase = await createClient();

  const [owner, records] = user
    ? await Promise.all([
        supabase.from("profiles").select("display_name").eq("id", listing.user_id).maybeSingle(),
        fetchTrustRecords(supabase, user, [listing.user_id]),
      ])
    : [null, new Map()];
  const record = records.get(listing.user_id);
  const ownerName = owner?.data?.display_name || "A neighbour";

  const images = [...listing.images].sort((a, b) => a.sort_order - b.sort_order);
  const terms = listingTerms({
    exchangeType: listing.exchange_type,
    priceCents: listing.price_cents,
    willTradeFor: listing.will_trade_for,
  });
  const isWanted = listing.listing_type === "wanted";
  const isActive = listing.status === "active";

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <SiteHeader current="browse" />

      <main className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">
        <Link href="/browse" className="inline-flex min-h-11 items-center text-sm font-semibold text-garden underline-offset-4 hover:underline">
          ← Back to the board
        </Link>

        {posted && isOwner && (
          <p role="status" className="mt-2 flex items-center gap-2 rounded-lg border-2 border-garden/20 bg-secondary p-4 font-medium">
            <CircleCheck className="size-5 shrink-0 text-garden" aria-hidden="true" />
            Your listing is on the board.
          </p>
        )}

        {!isActive && (
          <p className="mt-2 rounded-lg border-2 border-harvest bg-harvest/25 p-4 font-medium">
            {isOwner
              ? "This listing is marked as done, so it's hidden from the board."
              : "This listing is no longer on the board."}
          </p>
        )}

        <div className="mt-4 grid gap-8 lg:grid-cols-[3fr_2fr]">
          <section aria-label="Photos">
            {images.length > 0 ? (
              <ul className="grid grid-cols-2 gap-2">
                {images.map((image, index) => (
                  <li key={image.storage_path} className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-garden/15 bg-muted ${index === 0 ? "col-span-2" : ""}`}>
                    <Image
                      src={photoUrl(image.storage_path)}
                      alt={image.alt_text ?? ""}
                      fill
                      unoptimized
                      priority={index === 0}
                      sizes={index === 0 ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, 50vw"}
                      className="object-cover"
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className={`flex aspect-[4/3] items-center justify-center rounded-xl border-2 border-garden/15 ${isWanted ? "bg-muted" : "bg-sage/25"}`}>
                <Image src={`/brand/icon-${iconForCategory(listing.category?.slug)}.svg`} alt="" width={160} height={160} className="size-32 md:size-40" />
              </div>
            )}
          </section>

          <div>
            <div className="flex flex-wrap gap-2 font-mono">
              <Badge variant="outline" className={isWanted ? "border-garden/30 bg-paper text-garden" : "border-0 bg-sage text-garden"}>
                {isWanted ? "Looking for" : "Offering"}
              </Badge>
              <Badge variant="outline" className={listing.exchange_type === "trade" ? "border-0 bg-lavender text-garden" : listing.exchange_type === "free" ? "border-0 bg-harvest text-garden" : "border-garden/30 bg-paper text-garden"}>
                {EXCHANGE_LABELS[listing.exchange_type]}
              </Badge>
              {listing.category && (
                <Badge variant="outline" className="border-garden/30 bg-paper text-garden">{listing.category.name}</Badge>
              )}
            </div>

            <h1 className="mt-3 text-[1.75rem] font-bold leading-[1.15] md:text-[2.5rem]">{listing.title}</h1>

            {terms && <p className="mt-3 font-mono text-lg">{terms}</p>}

            <dl className="mt-4 space-y-1 font-mono text-sm text-muted-foreground">
              {listing.quantity && (
                <div className="flex gap-2"><dt>Amount:</dt><dd>{listing.quantity}</dd></div>
              )}
              {listing.payment_methods.length > 0 && (
                <div className="flex gap-2"><dt>Pays with:</dt><dd>{listing.payment_methods.map((m) => PAYMENT_LABELS[m]).join(", ")}</dd></div>
              )}
              <div className="flex items-center gap-2"><dt className="sr-only">Community</dt><MapPin className="size-4" aria-hidden="true" /><dd>{listing.village?.name}</dd></div>
              <div className="flex gap-2"><dt>Posted:</dt><dd>{dateFormatter.format(new Date(listing.created_at))}</dd></div>
            </dl>

            {listing.description && (
              <p className="mt-5 whitespace-pre-line leading-6">{listing.description}</p>
            )}

            <section aria-labelledby="who-heading" className="mt-6 rounded-xl border-2 border-garden/15 bg-paper p-4">
              <h2 id="who-heading" className="text-lg font-bold">
                {isOwner ? "Your listing" : user ? `Posted by ${ownerName}` : "Who posted this"}
              </h2>

              {user && record ? (
                <ul className="mt-3 space-y-2 text-sm">
                  <li className="flex items-center gap-2 font-semibold text-garden">
                    {record.isNew && record.vouchCount === 0 ? (
                      <><Sprout className="size-4" aria-hidden="true" />New here, no exchanges yet</>
                    ) : (
                      <><HeartHandshake className="size-4" aria-hidden="true" />Vouched for by {record.vouchCount} {record.vouchCount === 1 ? "neighbour" : "neighbours"}</>
                    )}
                  </li>
                  <li className="flex items-center gap-2">
                    <Handshake className="size-4 text-garden" aria-hidden="true" />
                    {record.exchangeCount} {record.exchangeCount === 1 ? "exchange" : "exchanges"} with {record.neighbourCount} {record.neighbourCount === 1 ? "neighbour" : "neighbours"}
                  </li>
                  {record.isContactVerified && (
                    <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-garden" aria-hidden="true" />Contact verified</li>
                  )}
                  <li className="font-mono text-muted-foreground">Member since {monthFormatter.format(new Date(record.memberSince))}</li>
                </ul>
              ) : !user ? (
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  <Link href={`/sign-in?next=${encodeURIComponent(`/listings/${listing.id}`)}`} className="font-semibold text-garden underline underline-offset-4">Sign in</Link>{" "}
                  to see who posted this and their Good Neighbour Record.
                </p>
              ) : null}

              {!isOwner && isActive && (
                <div className="mt-4">
                  <span className={`${buttonVariants({ size: "lg" })} pointer-events-none w-full bg-plum opacity-60`} aria-disabled="true">
                    <MessageCircle className="size-5" aria-hidden="true" />
                    Message {user ? ownerName : "the neighbour"}
                  </span>
                  <p className="mt-2 text-sm text-muted-foreground">Messaging is coming next.</p>
                </div>
              )}
            </section>

            {isOwner && (
              <section aria-label="Manage your listing" className="mt-4 space-y-3">
                <form action={setListingStatus}>
                  <input type="hidden" name="id" value={listing.id} />
                  <input type="hidden" name="status" value={isActive ? "completed" : "active"} />
                  <Button type="submit" size="lg" variant="outline" className="w-full">
                    {isActive ? "Mark as done" : "Put it back on the board"}
                  </Button>
                </form>

                <details className="rounded-xl border-2 border-garden/15 bg-paper p-4">
                  <summary className="min-h-11 cursor-pointer content-center font-semibold text-destructive">Delete this listing</summary>
                  <p className="mt-2 text-sm leading-6">This removes the listing and its photos for good.</p>
                  <form action={deleteListing} className="mt-3">
                    <input type="hidden" name="id" value={listing.id} />
                    <Button type="submit" size="lg" className="w-full bg-destructive text-cream hover:bg-destructive/90">Yes, delete it</Button>
                  </form>
                </details>
              </section>
            )}

            {!isOwner && (
              <p className="mt-4 rounded-xl border-2 border-harvest bg-harvest/25 p-4 text-sm leading-6">
                <strong>Stay safe:</strong> meet somewhere public, check the item
                before you pay, and never send money to someone you haven&apos;t met.
              </p>
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
      <MobileNav current="browse" />
    </div>
  );
}
