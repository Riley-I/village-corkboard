import Link from "next/link";
import { Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="border-b bg-paper">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
        <Link
          href="/"
          className="flex items-center text-garden"
          aria-label="Village Corkboard home"
        >
          <span className="font-heading text-2xl font-semibold tracking-tight">
            Village Corkboard
          </span>
        </Link>

        <nav
          className="hidden items-center gap-7 text-sm font-medium md:flex"
          aria-label="Main navigation"
        >
          <Link className="text-garden" href="/">
            Home
          </Link>

          <Link
            className="text-muted-foreground transition-colors hover:text-foreground"
            href="/explore"
          >
            Explore
          </Link>

          <Link
            className="text-muted-foreground transition-colors hover:text-foreground"
            href="/messages"
          >
            Messages
          </Link>

          <Link
            href="/post"
            className={cn(buttonVariants(), "gap-2")}
          >
            <Plus className="size-4" />
            Share something
          </Link>
        </nav>
      </div>
    </header>
  );
}