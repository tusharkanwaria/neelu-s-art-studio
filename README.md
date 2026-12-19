# Neelu Kanwaria: paintings and drawings

The portfolio and shop of painter Neelu Kanwaria. Visitors browse her original works and ask to buy one. Neelu manages paintings and orders from a private studio page on her phone.

## Features

**For visitors**

- Front page: her paintings on a deck of cards that deals itself and shuffles (swipe, arrow keys, pause)
- A dark gallery "room" that scrolls sideways on larger screens (a swipeable strip on phones)
- Gallery of works, newest first, filterable by available/sold and by medium; each painting opens with its frame growing into its own page
- Scroll-driven touches: masked headings, an "ink" statement in About, a slow portrait, a reading-progress hairline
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

Her first seven works ship with the site (`src/assets/works/`, listed in `CATALOGUE` in `src/lib/artworks.ts`). They are shown while the database has no paintings. In the studio a one-tap "Bring my paintings" card copies them into the database so she can add prices and mark them sold; links to the bundled pages keep working afterwards. Without Supabase settings the studio is switched off and visitors enquire by WhatsApp, phone or email.

Photos uploaded from the studio are stored twice: the full photo (max 1600 px) and a ~1000 px copy that phones load through `srcset`.

## Tech stack

- React 18, TypeScript, Vite, React Router, TanStack Query
- Tailwind CSS
- Supabase (Postgres with row-level security, Auth, Storage), called with plain `fetch` in `src/lib/artworks.ts`
- Supabase Edge Function `supabase/functions/instagram` for the Instagram API (token kept server-side, auto-renewed)
- Vitest for unit tests
- Hosting: kanwaria.in through a Cloudflare Worker (`cloudflare/worker.js`) that serves the built site from the `site` branch; also GitHub Pages via `.github/workflows/deploy-pages.yml` (`npm run build:pages`), or Vercel (`vercel.json`) / Netlify (`public/_headers`, `public/_redirects`)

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
