# Neelu Kanwaria — website setup (one time, ~30 min)

**Mummy's side:** open her private studio link → tap **"Send code to my WhatsApp"** → type the code → add paintings, change prices, see orders. No passwords.

**Buyers:** browse → open a painting → **Request to buy** → pay by UPI / chat on WhatsApp.

---

## 1. Supabase (database, photos, login) — free
1. Create a project at https://supabase.com.
2. **Authentication → Users → Add user**: her email **and** her phone (with country code, e.g. `919876543210`). Tick "auto confirm".
3. **SQL Editor** → paste `supabase/setup.sql` → Run. Then (with her email):
   ```sql
   insert into private.admins (user_id) select id from auth.users where email = 'her-email@example.com';
   ```
4. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up". Turn **on** Phone and Email.
5. **Authentication → Emails → "Magic Link" template**: make the body show the code, e.g. `Your login code is {{ .Token }}`.
6. **Project Settings → API**: copy Project URL and anon key.

## 2. WhatsApp login code (with automatic fallback)
The function `supabase/functions/send-otp` tries, in order: **Meta WhatsApp Cloud API → Twilio WhatsApp → Twilio SMS**. If all fail, she taps "Send code to my email instead" (free, built in). Set up at least one:

- **Meta WhatsApp Cloud API** (official; a few paise per code): create an app at developers.facebook.com → WhatsApp → get a phone number ID + permanent token → create an **Authentication** template named `login_code` (copy-code button) and wait for approval.
- **Twilio** (backup): account SID, auth token, a WhatsApp-enabled sender and/or an SMS number.

Deploy (needs the Supabase CLI):
```bash
supabase functions deploy send-otp --no-verify-jwt
supabase secrets set ADMIN_PHONE=919876543210 \
  META_WA_TOKEN=... META_WA_PHONE_ID=... META_WA_TEMPLATE=login_code META_WA_LANG=en \
  TWILIO_ACCOUNT_SID=... TWILIO_AUTH_TOKEN=... TWILIO_WA_FROM=+1... TWILIO_SMS_FROM=+1...
```
Then **Authentication → Hooks → Send SMS hook → HTTPS** → URL of the function → generate secret →
`supabase secrets set SEND_SMS_HOOK_SECRET='v1,whsec_...'`.

## 3. Deploy the website (Vercel or Netlify, free)
Import the GitHub repo and add:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_ADMIN_EMAIL=her-email@example.com
VITE_ADMIN_PHONE=919876543210
VITE_STUDIO_PATH=pick-something-unguessable-like-k7m2-atelier
```
Her studio is `yoursite.com/<VITE_STUDIO_PATH>`. On her phone: open it → **Add to Home Screen**.

## 4. Fill in her details
`src/config/site.ts`: phone/WhatsApp, email, location, Instagram, **UPI ID** (enables "Pay by UPI" + QR code). Replace `src/assets/artist-portrait.jpg` with a real photo of her.

## 5. Protect the accounts (the real weak spot)
2-step login on **your** GitHub, Supabase, Vercel/Netlify and Meta/Twilio accounts, and on **her email and WhatsApp** (WhatsApp → Settings → Account → Two-step verification).

---

## What protects the site (all tested)
- Every rule is enforced in the database, not the browser. Visitors can only read paintings and send a buy request. Only her account (allow-list) can change anything or see orders — other logged-in users are refused.
- Buyers can't change prices: the order price is taken from the database.
- Spam limits: 3 requests per phone per day, 30 per hour site-wide, hidden bot trap.
- Login codes only ever go to her number (checked server-side); the hook rejects forged calls.
- Auto-logout after 30 min idle / 12 h max; logout cancels the session on the server.
- Photos: images only, 5 MB, can't be overwritten; links must point to her storage.
- Security headers (CSP, HSTS, no framing); minified build, no source maps, no console output.
