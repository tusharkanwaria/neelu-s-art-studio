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

## 3. Put the website online at kanwaria.in (Cloudflare Pages, free)

**a. Move the domain's DNS to Cloudflare** (the domain stays registered at GoDaddy).
1. Sign up at https://dash.cloudflare.com → **Add a domain** → `kanwaria.in` → **Free** plan. Cloudflare copies your existing DNS records; if you use email on this domain, check the MX records are there.
2. Cloudflare shows two nameservers (like `xxx.ns.cloudflare.com`).
3. GoDaddy → **My Products** → `kanwaria.in` → **DNS** → **Nameservers** → **Change nameservers** → *I'll use my own nameservers* → paste both → Save. (If DNSSEC is on at GoDaddy, turn it off first.)
4. Wait until Cloudflare says the domain is **Active** (usually under an hour, at most a day).

**b. Create the site.**
1. Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → choose `tusharkanwaria/neelu-s-art-studio`.
2. Production branch: `main`. Framework preset: **Vite** (or None). Build command: `npm run build`. Output directory: `dist`.
3. Environment variables (Production): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ADMIN_EMAIL`, `VITE_STUDIO_PATH`. Leave them out for now to see the sample preview; add them later and click **Retry deployment**.
4. Save and Deploy. You get a `….pages.dev` address within a couple of minutes.

**c. Attach kanwaria.in.**
1. Pages project → **Custom domains** → **Set up a custom domain** → `kanwaria.in` → Activate. Repeat for `www.kanwaria.in`.
2. Cloudflare adds the DNS records and the HTTPS certificate by itself.

Every push to `main` now redeploys the site. Security headers and page links come from `public/_headers` and `public/_redirects`. Her studio lives at `https://kanwaria.in/<VITE_STUDIO_PATH>`.

(Alternatives: GitHub Pages via `.github/workflows/deploy-pages.yml`, or Netlify with the same build settings.)

## 4. Fill in her details
`src/config/site.ts`: phone/WhatsApp, email, location, Instagram, **UPI ID** (enables "Pay by UPI" + QR code), reply time, delivery text, her real returns policy, and whether she gives a certificate of authenticity. Only promise what she really offers. Replace `src/assets/artist-portrait.jpg` with a real photo of her.

## 5. Connect Instagram (optional, free)
This adds two things: her latest Instagram posts on the homepage, and an **"Also post on Instagram"** tick-box in her studio when she adds a painting.

1. **Her account must be professional.** Instagram app → Settings → *Account type and tools* → *Switch to professional account* (Creator is fine).
2. **Create a Meta app.** https://developers.facebook.com → My Apps → Create app → use case **"Manage messaging & content on Instagram"** (Instagram API with Instagram login).
3. In the app: **Instagram → API setup with Instagram business login → Generate access tokens → Add account**, log in as her, allow *instagram_business_basic* and *instagram_business_content_publish*, then **copy the token**.
4. Deploy the server function and give it the token (needs the Supabase CLI):
   ```bash
   supabase functions deploy instagram --no-verify-jwt
   supabase secrets set INSTAGRAM_ACCESS_TOKEN='<token>' \
     SITE_URL='https://kanwaria.in' \
     ALLOWED_ORIGINS='https://kanwaria.in,https://www.kanwaria.in'
   ```
   (`--no-verify-jwt` is intentional: the feed is public, and posting checks her login inside the function.)

That's it. The token is stored only in the database (browsers can never read it) and **renews itself automatically** before its 60 days run out, as long as the site gets a visit at least every few weeks. If it ever expires, repeat step 3–4 with a new token and run `delete from public.instagram_account;` in the SQL editor.

## 6. Protect the accounts (the real weak spot)
2-step login on **your** GitHub, Supabase, Resend and Vercel/Netlify accounts, and on **her email** — whoever can read her email can open her studio.

---

## What protects the site (all tested)
- Every rule is enforced in the database, not the browser. Visitors can only read paintings and send a buy request. Only her account (allow-list) can change anything or see orders — other logged-in users are refused.
- Buyers can't change prices: the order price is taken from the database.
- Spam limits: 3 requests per phone number and 5 per visitor per day, a site-wide brake, hidden bot trap.
- Login codes only go to her email; nobody else can sign up.
- Auto-logout after 30 min idle / 12 h max; logout cancels the session on the server.
- Photos: images only, 5 MB, can't be overwritten; links must point to her storage.
- Security headers (CSP, HSTS, no framing); minified build, no source maps, no console output. On GitHub Pages the CSP is built into the page.
- Instagram token is readable only by the server function; only her login can post.
