import {
  BadgeCheck,
  Handshake,
  HeartHandshake,
  Users,
} from "lucide-react";

const steps = [
  {
    icon: Handshake,
    title: "You both confirm",
    description:
      "An exchange only counts when the buyer and the seller agree it happened.",
  },
  {
    icon: HeartHandshake,
    title: "Neighbours vouch",
    description:
      "After an exchange, you can vouch for each other and say thank you.",
  },
  {
    icon: Users,
    title: "Trust grows",
    description:
      "Your record can't be bought, traded or edited. It's earned one neighbour at a time.",
  },
];

export function GoodNeighbourSection() {
  return (
    <section
      className="border-y bg-paper"
      aria-labelledby="good-neighbour-heading"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:px-8 lg:grid-cols-[1.6fr_1fr] lg:items-center">
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-garden">
            The Good Neighbour Record
          </p>

          <h2
            id="good-neighbour-heading"
            className="text-3xl font-semibold tracking-tight"
          >
            Know who you&apos;re trading with.
          </h2>

          <p className="mt-3 max-w-xl leading-7 text-muted-foreground">
            Every confirmed exchange builds your Good Neighbour Record, so you
            can buy, sell and trade with people your community trusts.
          </p>

          <ul className="mt-7 grid gap-6 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, description }) => (
              <li key={title}>
                <Icon className="size-6 text-garden" aria-hidden="true" />

                <h3 className="mt-3 text-lg font-semibold">{title}</h3>

                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <figure>
          <div className="rounded-xl border bg-background p-6 shadow-sm">
            <p className="font-heading text-xl font-semibold">Maya</p>

            <p className="text-sm text-muted-foreground">
              Rossland · Member since 2026
            </p>

            <p className="mt-5 flex items-center gap-2 font-semibold text-garden">
              <HeartHandshake className="size-5" aria-hidden="true" />
              Vouched for by 5 neighbours
            </p>

            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Handshake className="size-4 text-garden" aria-hidden="true" />
                12 exchanges with 9 neighbours
              </li>

              <li className="flex items-center gap-2">
                <BadgeCheck className="size-4 text-garden" aria-hidden="true" />
                Contact verified
              </li>
            </ul>

            <ul
              className="mt-5 flex flex-wrap gap-2 text-xs font-medium"
              aria-label="Thank-yous"
            >
              {["As described", "On time", "Friendly"].map((tag) => (
                <li
                  key={tag}
                  className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </div>

          <figcaption className="mt-3 text-sm leading-6 text-muted-foreground">
            Example record. It&apos;s a helpful sign, not a guarantee, so meet
            safely and pay when you pick up.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
