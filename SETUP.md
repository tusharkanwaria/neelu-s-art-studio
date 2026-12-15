# Neelu Kanwaria — website setup (one time, ~20 min)

Mummy only ever uses her private studio link → types her password → "Add New Painting" / tap a painting to change price or mark sold.

## 1. Database + photos (Supabase, free)
1. Create a project at https://supabase.com.
2. Authentication → Users → **Add user** → her email + a **strong** password (12+ characters; a short phrase is fine, e.g. `Neelu-paints-faces-1965`).
3. SQL Editor → paste `supabase/setup.sql` → Run.
4. Then run (with her email) — this makes her the **only** person who can change anything:
   ```sql
   insert into private.admins (user_id) select id from auth.users where email = 'her-email@example.com';
   ```
5. Authentication → Sign In / Providers → turn **off** "Allow new users to sign up".
6. Authentication → Policies/Passwords → minimum length 12.
7. Project Settings → API → copy the **Project URL** and **anon public key**.

## 2. Deploy (Vercel or Netlify, free)
Import the GitHub repo and add environment variables:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_ADMIN_EMAIL=her-email@example.com
VITE_STUDIO_PATH=pick-something-unguessable-like-k7m2-atelier
```

Her editing page is then `yoursite.com/<VITE_STUDIO_PATH>`. Security headers (CSP, HSTS, no framing) are already in `vercel.json` / `public/_headers`.

## 3. Finish
- Put her real phone/WhatsApp, email and location in `src/config/site.ts`.
- Replace `src/assets/artist-portrait.jpg` with a real photo of her.
- On her phone: open the studio link → **Add to Home Screen**.

## 4. Protect the accounts (the real weak spot)
Turn on 2-factor login for **your** GitHub, Supabase and Vercel/Netlify accounts, and for **her email account** (password resets go there).

## What protects the site
- The browser is never trusted. All rules live in the database: visitors can only read; only the user in `private.admins` can add/edit/delete. Anyone else, even with a login, gets refused.
- The anon key in the website is public by design — it can only do what the rules above allow.
- Auto-logout after 30 min idle / 12 h max; logout revokes the session on the server.
- Supabase rate-limits password guesses.
- Uploads: images only, 5 MB max, can't overwrite. Photo links must point to her own bucket.
- Production build: minified, no source maps, no console output; studio code loads only on the studio page.
