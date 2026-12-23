import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

type SiteHeaderProps = {
  current?: "home" | "browse" | "post" | "messages" | "profile";
};

const linkClass =
  "inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-garden";

export async function SiteHeader({ current }: SiteHeaderProps) {
  const user = await getCurrentUser();

  return (
    <header className="border-b-2 border-garden/10 bg-paper">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-8">
        <Link href="/" className="shrink-0">
          <Image
            src="/brand/logo-horizontal-simple.svg"
            alt="Village Corkboard"
            width={160}
            height={65}
            priority
            className="h-auto w-40 md:w-44"
          />
        </Link>

        <nav
          className="hidden items-center gap-7 text-base font-medium md:flex"
          aria-label="Main navigation"
        >
          <Link
            className={linkClass}
            href="/"
            aria-current={current === "home" ? "page" : undefined}
          >
            Home
          </Link>

          <Link className={linkClass} href="/browse" aria-current={current === "browse" ? "page" : undefined}>
            Browse
          </Link>

          <Link className={linkClass} href="/messages" aria-current={current === "messages" ? "page" : undefined}>
            Messages
          </Link>

          <Link
            className={linkClass}
            href={user ? "/profile" : "/sign-in"}
            aria-current={current === "profile" ? "page" : undefined}
          >
            {user ? "Profile" : "Sign in"}
          </Link>

          <Link href="/post" aria-current={current === "post" ? "page" : undefined} className={cn(buttonVariants(), "gap-2 px-4")}>
            <Plus className="size-4" aria-hidden="true" />
            Post a listing
          </Link>
        </nav>
      </div>
    </header>
  );
}
