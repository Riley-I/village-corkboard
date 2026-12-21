# Village Corkboard

Grown, made and traded by your neighbours.

A community noticeboard where neighbours buy, sell, trade and give away
locally grown, made and produced goods. People pay each other directly; the
app never handles money. Trust comes from the Good Neighbour Record: confirmed
exchanges and vouches between neighbours.

Built with Next.js, Supabase and Tailwind CSS.

## Running it locally

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and fill in the values. To use a local
database, run `npx supabase start` (needs Docker), which prints the local URL
and publishable key.

## Environment variables

| Name | What it is |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | The Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | The Supabase publishable key. It is safe to expose; row-level security protects the data. |
| `SITE_URL` | The public address of the app, such as `https://example.ca`. Sign-in links point here. |
| `CONTACT_EMAIL` | Shown on the privacy page for access and deletion requests. |

Never put the Supabase secret or service role key in this app.

## Database changes

Migrations live in `supabase/migrations`. Before applying them to the live
project, always check what would run:

```bash
npx supabase db push --linked --dry-run
```

## Going live

1. In Supabase, under **Authentication > URL Configuration**, set the Site
   URL to the public address and add `https://<your domain>/auth/confirm` to
   the redirect URLs.
2. Under **Authentication > Emails > SMTP Settings**, set up custom SMTP.
   Supabase's built-in email only sends to project team members.
3. Deploy (for example on Vercel) with the environment variables above.

## Brand assets

The SVG brand kit lives in `assets/brand`. The files the site serves are in
`public/brand`.
