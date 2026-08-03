# Luxe Dashboard

Operations dashboard for Luxe Development Group. Next.js 14 + Supabase + Vercel, with Bolt — an
embedded Claude assistant that can read and write everything in the app.

## Setup

1. `npm install`
2. Copy `.env.local.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` — already set to the LUXE DASHBOARD project
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase > Project Settings > API > publishable key
   - `SUPABASE_SERVICE_ROLE_KEY` — same page, secret key. Server-only, never exposed to the browser.
   - `ANTHROPIC_API_KEY` — console.anthropic.com
3. Create the login user: Supabase > Authentication > Users > Add user. Use email + password and
   check "Auto Confirm User". That's the shared team credential.
4. `npm run dev`

## Deploy

Push to GitHub and import in Vercel, or drag the folder into Vercel Drop. Add all four environment
variables in Vercel > Project Settings > Environment Variables before the first build.

## Structure

- `app/page.tsx` — home: task stats and configurable tiles
- `app/v/[id]` — saved views, plus auto-generated views per record type (`/v/type-active`)
- `app/i/[id]` — record detail: attachments on top, tasks, log, editable fields
- `app/api/bolt/route.ts` — Bolt's tools and system prompt
- `lib/data.ts` — the filter engine that powers saved views
- `components/Views.tsx` — table, board, cards, checklist renderers

## Adding capability

New record types and new views are data, not code — create them from the Bolt bar
("make me a warranty claim type with a date received and a status") and they appear in the sidebar.
