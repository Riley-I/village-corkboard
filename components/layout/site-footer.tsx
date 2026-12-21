import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-garden/10 bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between md:px-8">
        <p>
          Village Corkboard is an early prototype. Neighbours pay each other
          directly; we never handle money.
        </p>

        <nav aria-label="Footer">
          <Link
            href="/privacy"
            className="inline-flex min-h-11 items-center font-semibold text-garden underline-offset-4 hover:underline"
          >
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}
