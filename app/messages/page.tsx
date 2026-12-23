import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Messages",
};

export default async function MessagesPage() {
  await requireUser("/messages");

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <SiteHeader current="messages" />

      <main className="mx-auto flex max-w-md flex-col items-center px-4 py-12 text-center md:py-20">
        <Image src="/brand/good-neighbour.svg" alt="" width={96} height={96} className="size-24" />
        <h1 className="mt-4 text-[1.75rem] font-bold leading-[1.15] md:text-[2.5rem]">Messages are coming next</h1>
        <p className="mt-3 leading-6 text-muted-foreground">
          Soon you&apos;ll be able to message neighbours about their listings,
          confirm exchanges and vouch for each other here.
        </p>
        <Link href="/browse" className={`${buttonVariants({ size: "lg" })} mt-6`}>
          Browse the board
        </Link>
      </main>

      <SiteFooter />
      <MobileNav current="messages" />
    </div>
  );
}
