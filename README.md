# Neelu Kanwaria: paintings and drawings

The portfolio and shop of painter Neelu Kanwaria. Visitors browse her original works and ask to buy one. Neelu manages paintings and orders from a private studio page on her phone.

## Features

**For visitors**

- Gallery of works, newest first, filterable by available/sold and by medium
- A page for each artwork with size (cm and inches), medium, year, framing, price, full-screen zoom and sharing
- "Request to buy" form. The price comes from the database and nothing is charged.
- After a request: an order reference, plus an optional UPI payment link and QR code
- WhatsApp contact everywhere, and a contact form that opens WhatsApp with the message filled in
- Her latest Instagram posts on the homepage, and a link from each artwork to its Instagram post

**For Neelu's studio** (hidden URL set by `VITE_STUDIO_PATH`)

- Login with a one-time code sent to her email. No password.
- Add or edit a painting: photo (shrunk on the phone before upload), price, status, title, medium, size, year, framing, description
- "Also post on Instagram" tick-box: posts the painting with a ready-made caption and link back to the site
- Order list with call/WhatsApp buttons. Marking an order paid marks the painting sold; cancelling a paid order puts it back on sale.
- Large controls and Hindi labels. Logs out automatically after 30 minutes of inactivity or 12 hours.

Without Supabase settings, the site shows six labelled sample works and the studio is switched off.

## Tech stack

- React 18, TypeScript, Vite, React Router, TanStack Query
- Tailwind CSS
- Supabase (Postgres with row-level security, Auth, Storage), called with plain `fetch` in `src/lib/artworks.ts`
- Supabase Edge Function `supabase/functions/instagram` for the Instagram API (token kept server-side, auto-renewed)
- Vitest for unit tests
- Hosting: GitHub Pages via `.github/workflows/deploy-pages.yml` (`npm run build:pages`), or Vercel (`vercel.json`) / Netlify (`public/_headers`, `public/_redirects`)

## Local development

```sh
npm install
cp .env.example .env.local   # optional: fill in to use a real Supabase project
npm run dev                  # http://localhost:8080
```

| Command             | What it does                  |
| ------------------- | ----------------------------- |
| `npm run dev`       | Dev server                    |
| `npm run build`     | Production build into `dist/` |
| `npm run preview`   | Serve the production build    |
| `npm test`          | Unit tests (Vitest)           |
| `npm run typecheck` | TypeScript check              |
| `npm run lint`      | ESLint                        |

## Going live

Follow [SETUP.md](./SETUP.md) to set up Supabase (`supabase/setup.sql`), email login and hosting.

## Folders

```
src/
  pages/        Index (home), ArtworkPage, Studio (Neelu's editor), NotFound
  components/   Site sections, ArtCard, BuyForm, Lightbox, Navbar, Footer
  components/ui Toast and tooltip primitives (shadcn/ui)
  config/site.ts  Contact details, UPI ID, delivery and returns text. Edit this first.
  lib/artworks.ts Supabase client: artworks, orders, login, uploads
  hooks/        Data hooks
  test/         Unit tests
supabase/setup.sql  Tables, security rules, order function, storage bucket
public/         Favicon, robots.txt, hosting headers and redirects
```
