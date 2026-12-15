# Neelu Kanwaria — website setup (one time, ~15 min)

Mummy only ever uses **yoursite.com/studio** → types her password → "Add New Painting" / tap a painting to change price or mark sold. Everything below is for you, once.

## 1. Database + photo storage (Supabase, free)
1. Create a project at https://supabase.com.
2. SQL Editor → paste `supabase/setup.sql` → Run.
3. Authentication → Users → **Add user** → her email + a simple password she'll remember.
4. Authentication → Sign In / Providers → turn **off** "Allow new users to sign up" (so only she can edit).
5. Project Settings → API → copy the **Project URL** and **anon public key**.

## 2. Deploy (Vercel or Netlify, free)
Import this GitHub repo, then add environment variables:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_ADMIN_EMAIL=her-email@example.com
```

Deploy. (If you keep using Lovable instead, add the same variables there.)

## 3. Finish
- Put her real phone/WhatsApp, email and location in `src/config/site.ts`.
- Replace `src/assets/artist-portrait.jpg` with a real photo of her.
- On her phone: open `/studio`, log in once, then **Share → Add to Home Screen**. It stays logged in.

Until step 1–2 are done, the site shows sample images.
