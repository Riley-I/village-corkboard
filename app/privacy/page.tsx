import type { Metadata } from "next";

import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Village Corkboard collects, who can see it and how to remove it.",
};

const contactEmail = process.env.CONTACT_EMAIL;

const sections: { heading: string; body: React.ReactNode }[] = [
  {
    heading: "What we collect",
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>Your email address, so we can send you sign-in links.</li>
        <li>
          The profile you fill in: your name, your village and anything you
          choose to write about yourself.
        </li>
        <li>
          What you do on the board: your listings and photos, your messages,
          the exchanges you confirm, the neighbours you vouch for, and any
          reports or blocks you make.
        </li>
      </ul>
    ),
  },
  {
    heading: "Who can see it",
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>Only you can see your email address.</li>
        <li>
          Your profile and Good Neighbour Record are visible only to people who
          are signed in, never to the public or search engines.
        </li>
        <li>Your messages are visible only to you and the person you are writing to.</li>
        <li>
          Active listings can be seen by anyone, so don&apos;t put your home
          address or phone number in a listing.
        </li>
      </ul>
    ),
  },
  {
    heading: "What we don't do",
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>We never handle payments. You pay each other directly.</li>
        <li>We don&apos;t sell your information or share it with advertisers.</li>
        <li>
          We don&apos;t use advertising or tracking cookies. The only cookies
          keep you signed in.
        </li>
      </ul>
    ),
  },
  {
    heading: "Where it's stored",
    body: (
      <p>
        Your account, listings and messages are stored in Canada, in
        Supabase&apos;s Canada (Central) data centre. The website itself runs
        on Vercel in the United States, so information passes through US
        servers while you use the site and may be accessed there under US
        law.
      </p>
    ),
  },
  {
    heading: "Removing your information",
    body: (
      <p>
        You can change your profile at any time.{" "}
        {contactEmail ? (
          <>
            To see what we hold about you or to delete your account, email{" "}
            <a
              href={`mailto:${contactEmail}`}
              className="font-semibold text-garden underline underline-offset-4"
            >
              {contactEmail}
            </a>
            .
          </>
        ) : (
          "To see what we hold about you or to delete your account, contact us and we'll take care of it."
        )}
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <SiteHeader />

      <main className="mx-auto max-w-2xl px-4 py-8 md:py-16">
        <h1 className="text-[1.75rem] font-bold leading-[1.15] md:text-[2.5rem]">
          Privacy
        </h1>

        <p className="mt-3 font-mono text-sm text-muted-foreground">
          Updated December 22, 2026
        </p>

        <p className="mt-6 leading-6">
          Village Corkboard is an early prototype that helps neighbours buy,
          sell and trade things they&apos;ve grown and made. Here&apos;s what
          we keep and why, in plain language.
        </p>

        {sections.map(({ heading, body }) => (
          <section key={heading} className="mt-8 leading-6">
            <h2 className="mb-3 text-[1.375rem] font-bold leading-[1.25]">
              {heading}
            </h2>
            {body}
          </section>
        ))}
      </main>

      <SiteFooter />
      <MobileNav />
    </div>
  );
}
