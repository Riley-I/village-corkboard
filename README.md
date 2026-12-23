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
| `PREVIEW_PASSWORD` | While set, every page asks for this password (any username). Remove it at launch. |
| `INVITE_ONLY` | `true` shows an invite-only note on the sign-in page. Pair it with sign-ups switched off in Supabase. |
| `ALLOW_INDEXING` | Leave unset until launch so search engines don't list the site. Set to `true` to allow them. |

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

### While in development

- Keep `PREVIEW_PASSWORD` set and leave `ALLOW_INDEXING` unset.
- In Supabase, turn off **Allow new users to sign up** and invite testers
  under **Authentication > Users**. People without an invitation see the
  normal "check your email" screen, but no email is sent.

### At launch

Remove `PREVIEW_PASSWORD` and `INVITE_ONLY`, set `ALLOW_INDEXING=true`,
turn sign-ups back on in Supabase, and redeploy.

## Brand assets

The SVG brand kit lives in `assets/brand`. The files the site serves are in
`public/brand`.
