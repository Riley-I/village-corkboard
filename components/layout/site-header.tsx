import Link from "next/link";
import { Plus, Sprout } from "lucide-react";

import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="border-b bg-paper">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-garden"
          aria-label="GrownHere home"
        >
          <Sprout className="size-6" strokeWidth={2.2} />

          <span className="font-heading text-2xl font-semibold tracking-tight">
            GrownHere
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

        <Button
            nativeButton={false}
            render={
                <Link href="/post">
                <Plus />
                Post something
                </Link>
            }
            />
        </nav>
      </div>
    </header>
  );
}