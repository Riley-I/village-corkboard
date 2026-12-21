import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

type SiteHeaderProps = {
  current?: "home" | "profile";
};

const linkClass =
  "text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-garden";

export async function SiteHeader({ current }: SiteHeaderProps) {
  const user = await getCurrentUser();

  return (
    <header className="border-b-2 border-garden/10 bg-paper">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-garden"
          aria-label="Village Corkboard home"
        >
          <Image
            src="/brand/mark-simple.svg"
            alt=""
            width={40}
            height={40}
            priority
            className="size-9 md:size-10"
          />

          <span className="font-heading text-xl font-bold leading-none tracking-tight md:text-2xl">
            Village Corkboard
          </span>
        </Link>

        <nav
          className="hidden items-center gap-7 text-sm font-medium md:flex"
          aria-label="Main navigation"
        >
          <Link
            className={linkClass}
            href="/"
            aria-current={current === "home" ? "page" : undefined}
          >
            Home
          </Link>

          <Link
            className={linkClass}
            href="/explore"
          >
            Explore
          </Link>

          <Link
            className={linkClass}
            href="/messages"
          >
            Messages
          </Link>

          <Link
            className={linkClass}
            href={user ? "/profile" : "/sign-in"}
            aria-current={current === "profile" ? "page" : undefined}
          >
            {user ? "Profile" : "Sign in"}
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