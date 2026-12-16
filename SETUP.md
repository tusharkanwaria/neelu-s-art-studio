# Neelu Kanwaria — website setup (one time, ~30 min)

**Mummy's side:** open her private studio link → tap **"Send me a login code"** → type the 6-digit code from her email → add paintings, change prices, see orders. No passwords.

**Buyers:** browse → open a painting → **Request to buy** → pay by UPI / chat on WhatsApp.

---

## 1. Supabase (database, photos, login) — free
1. Create a project at https://supabase.com.
2. **Authentication → Users → Add user**: her email. Tick "auto confirm".
3. **SQL Editor** → paste `supabase/setup.sql` → Run. Then (with her email):
   ```sql
   insert into private.admins (user_id) select id from auth.users where email = 'her-email@example.com';
   ```
4. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up". Keep Email on.
5. **Authentication → Emails → "Magic Link" template**: subject `Your login code`, body `Your code for My Studio is {{ .Token }}. It works for one hour.`
6. **Project Settings → API**: copy Project URL and anon key.

## 2. Email codes through Resend — free (3,000 emails a month)
Supabase's built-in email only sends 2 emails an hour, so connect a free sender:
1. Sign up at https://resend.com and add your domain (or use their test domain while trying it out).
2. Resend → **SMTP** → copy host `smtp.resend.com`, port `465`, user `resend`, and an API key as the password.
3. Supabase → **Authentication → Emails → SMTP Settings** → enable custom SMTP → paste those → sender e.g. `studio@yourdomain.com`.

## 3. Deploy the website (Vercel or Netlify, free)
Import the GitHub repo and add:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_ADMIN_EMAIL=her-email@example.com
VITE_STUDIO_PATH=pick-something-unguessable-like-k7m2-atelier
```
Her studio is `yoursite.com/<VITE_STUDIO_PATH>`. On her phone: open it → **Add to Home Screen**.

## 4. Fill in her details
`src/config/site.ts`: phone/WhatsApp, email, location, Instagram, **UPI ID** (enables "Pay by UPI" + QR code), reply time, delivery text, her real returns policy, and whether she gives a certificate of authenticity. Only promise what she really offers. Replace `src/assets/artist-portrait.jpg` with a real photo of her.

## 5. Protect the accounts (the real weak spot)
2-step login on **your** GitHub, Supabase, Resend and Vercel/Netlify accounts, and on **her email** — whoever can read her email can open her studio.

---

## What protects the site (all tested)
- Every rule is enforced in the database, not the browser. Visitors can only read paintings and send a buy request. Only her account (allow-list) can change anything or see orders — other logged-in users are refused.
- Buyers can't change prices: the order price is taken from the database.
- Spam limits: 3 requests per phone per day, 30 per hour site-wide, hidden bot trap.
- Login codes only go to her email; nobody else can sign up.
- Auto-logout after 30 min idle / 12 h max; logout cancels the session on the server.
- Photos: images only, 5 MB, can't be overwritten; links must point to her storage.
- Security headers (CSP, HSTS, no framing); minified build, no source maps, no console output.
