import Link from "next/link";
import {
  Home,
  MessageCircle,
  Plus,
  Search,
  UserRound,
} from "lucide-react";

type MobileNavProps = {
  current?: "home" | "browse" | "post" | "messages" | "profile";
};

export function MobileNav({ current }: MobileNavProps) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-garden/10 bg-paper/95 backdrop-blur md:hidden"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-end px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1">
        <MobileNavItem
          href="/"
          icon={<Home />}
          label="Home"
          active={current === "home"}
        />

        <MobileNavItem href="/browse" icon={<Search />} label="Browse" active={current === "browse"} />

        <Link
          href="/post"
          aria-current={current === "post" ? "page" : undefined}
          className="flex min-h-11 flex-col items-center gap-1 text-xs font-medium text-garden"
        >
          <span className="-mt-6 flex size-12 items-center justify-center rounded-xl border-2 border-paper bg-garden text-cream">
            <Plus className="size-6" aria-hidden="true" />
          </span>

          <span>Post</span>
        </Link>

        <MobileNavItem
          href="/messages"
          icon={<MessageCircle />}
          label="Messages"
          active={current === "messages"}
        />

        <MobileNavItem
          href="/profile"
          icon={<UserRound />}
          label="Profile"
          active={current === "profile"}
        />
      </div>
    </nav>
  );
}

function MobileNavItem({
  href,
  icon,
  label,
  active = false,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg py-1 text-xs font-medium ${
        active ? "text-garden" : "text-muted-foreground"
      }`}
    >
      <span className="[&>svg]:size-5" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
    </Link>
  );
}
