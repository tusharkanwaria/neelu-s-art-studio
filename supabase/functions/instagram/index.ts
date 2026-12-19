// Instagram connection for Neelu Kanwaria's site (Supabase Edge Function).
//
//   GET  /functions/v1/instagram            -> her latest Instagram posts (public, cached 1 hour)
//   POST /functions/v1/instagram {artwork_id} -> post that artwork to her Instagram (her login only)
//
// The Instagram access token lives only in the database table public.instagram_account,
// which browsers cannot read. It is seeded once from the INSTAGRAM_ACCESS_TOKEN secret and
// then renewed automatically before it expires (Instagram tokens last 60 days).

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SITE_URL = (Deno.env.get("SITE_URL") || "https://kanwaria.in").replace(/\/$/, "");
const ALLOWED_ORIGINS = (Deno.env.get("ALLOWED_ORIGINS") ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const IG = "https://graph.instagram.com/v26.0";

const DAY = 24 * 60 * 60 * 1000;
const FEED_TTL = 60 * 60 * 1000;

interface Account {
  id: number;
  ig_user_id: string | null;
  username: string | null;
  access_token: string;
  token_refreshed_at: string;
  expires_at: string | null;
  feed: FeedItem[] | null;
  feed_cached_at: string | null;
}

interface FeedItem {
  id: string;
  caption: string;
  image: string;
  permalink: string;
  timestamp: string;
  type: string;
  likes: number;
  comments: number;
}

// ---------- helpers ----------
const cors = (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  const allow = ALLOWED_ORIGINS.length === 0 ? "*" : ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    Vary: "Origin",
  };
};

const json = (req: Request, status: number, body: unknown, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(req), "Content-Type": "application/json", ...extra },
  });

const db = (path: string, init: RequestInit = {}) =>
  fetch(`${SB_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

const igGet = async (path: string, params: Record<string, string>) => {
  const res = await fetch(`${IG}/${path}?${new URLSearchParams(params)}`);
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) throw new Error(`instagram ${path}: ${res.status} ${JSON.stringify(body.error ?? body).slice(0, 300)}`);
  return body;
};

const igPost = async (path: string, params: Record<string, string>) => {
  const res = await fetch(`${IG}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) throw new Error(`instagram ${path}: ${res.status} ${JSON.stringify(body.error ?? body).slice(0, 300)}`);
  return body;
};

// ---------- account + token ----------
const loadAccount = async (): Promise<Account | null> => {
  const res = await db("instagram_account?id=eq.1&select=*");
  if (!res.ok) throw new Error(`db read ${res.status}`);
  const rows = (await res.json()) as Account[];
  return rows[0] ?? null;
};

const saveAccount = async (patch: Partial<Account>) => {
  const res = await db("instagram_account?on_conflict=id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ id: 1, ...patch }),
  });
  if (!res.ok) throw new Error(`db write ${res.status} ${await res.text()}`);
};

/** Returns a working account, seeding it from the secret the first time and renewing the token when due. */
const getAccount = async (): Promise<Account | null> => {
  let acc = await loadAccount();
  const now = Date.now();

  if (!acc) {
    const seed = Deno.env.get("INSTAGRAM_ACCESS_TOKEN");
    if (!seed) return null;
    const me = await igGet("me", { fields: "user_id,username", access_token: seed });
    acc = {
      id: 1,
      ig_user_id: String(me.user_id ?? me.id),
      username: me.username ?? null,
      access_token: seed,
      token_refreshed_at: new Date(now).toISOString(),
      expires_at: new Date(now + 60 * DAY).toISOString(),
      feed: null,
      feed_cached_at: null,
    };
    await saveAccount(acc);
  }

  // Renew when less than 20 days are left (Instagram allows it once the token is a day old).
  const expires = acc.expires_at ? Date.parse(acc.expires_at) : now;
  const age = now - Date.parse(acc.token_refreshed_at);
  if (expires - now < 20 * DAY && age > DAY) {
    try {
      const r = await igGet("refresh_access_token", { grant_type: "ig_refresh_token", access_token: acc.access_token });
      const patch = {
        access_token: r.access_token as string,
        token_refreshed_at: new Date(now).toISOString(),
        expires_at: new Date(now + Number(r.expires_in ?? 60 * 86400) * 1000).toISOString(),
      };
      await saveAccount(patch);
      acc = { ...acc, ...patch };
      console.log("instagram token renewed");
    } catch (e) {
      console.error("token renew failed", (e as Error).message);
    }
  }
  return acc;
};

// ---------- feed ----------
const getFeed = async (acc: Account) => {
  const fresh = acc.feed_cached_at && Date.now() - Date.parse(acc.feed_cached_at) < FEED_TTL;
  if (fresh && acc.feed) return acc.feed;
  try {
    const r = await igGet("me/media", {
      fields: "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count",
      limit: "30",
      access_token: acc.access_token,
    });
    const items: FeedItem[] = (r.data ?? [])
      .map((m: Record<string, string>) => ({
        id: m.id,
        caption: (m.caption ?? "").slice(0, 300),
        // Videos show their cover image; media_url can be missing, so fall back.
        image: m.media_type === "VIDEO" ? m.thumbnail_url ?? "" : m.media_url ?? m.thumbnail_url ?? "",
        permalink: m.permalink ?? "",
        timestamp: m.timestamp ?? "",
        type: m.media_type ?? "IMAGE",
        likes: Number(m.like_count ?? 0),
        comments: Number(m.comments_count ?? 0),
      }))
      .filter((m: FeedItem) => m.image && m.permalink);
    await saveAccount({ feed: items, feed_cached_at: new Date().toISOString() });
    return items;
  } catch (e) {
    console.error("feed fetch failed", (e as Error).message);
    return acc.feed ?? []; // show the last good copy rather than nothing
  }
};

// ---------- publish ----------
const isAdmin = async (req: Request) => {
  const auth = req.headers.get("authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return false;
  const res = await fetch(`${SB_URL}/rest/v1/rpc/is_admin`, {
    method: "POST",
    headers: { apikey: ANON_KEY, Authorization: auth, "Content-Type": "application/json" },
    body: "{}",
  });
  return res.ok && (await res.json()) === true;
};

const tags: Record<string, string> = {
  "Charcoal on Paper": "#charcoaldrawing #charcoal",
  "Soft Pastels": "#softpastel #pastelart",
  "Acrylic on Canvas": "#acrylicpainting #acrylic",
  "Pour Painting": "#pourpainting #fluidart",
  "Pencil Drawing": "#pencildrawing #sketch",
  "Mixed Media": "#mixedmedia",
};

const caption = (a: Record<string, unknown>) => {
  const lines: string[] = [];
  lines.push([a.title, a.year].filter(Boolean).join(", "));
  const h = Number(a.height_cm), w = Number(a.width_cm);
  const size = h && w ? `${h} × ${w} cm` : (a.size as string) || "";
  lines.push([a.medium, size].filter(Boolean).join(", "));
  if (a.status === "available") {
    lines.push(a.price ? `Original, available for ₹${Number(a.price).toLocaleString("en-IN")}` : "Original, available");
  }
  if (a.description) lines.push("", String(a.description).slice(0, 600));
  if (SITE_URL) lines.push("", `See it and enquire: ${SITE_URL}/art/${a.id}`);
  lines.push("", `#neelukanwaria #indianart #indianartist #originalart ${tags[a.medium as string] ?? ""}`.trim());
  return lines.join("\n").slice(0, 2100);
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const publish = async (acc: Account, artworkId: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(artworkId)) throw new Error("bad artwork id");
  const res = await db(`artworks?id=eq.${artworkId}&select=*`);
  const art = ((await res.json()) as Record<string, unknown>[])[0];
  if (!art) throw new Error("artwork not found");
  const imageUrl = String(art.image_url);
  if (!imageUrl.startsWith(`${SB_URL}/storage/v1/object/public/artworks/`)) throw new Error("image is not in the artworks bucket");

  const container = await igPost(`${acc.ig_user_id}/media`, {
    image_url: imageUrl,
    caption: caption(art),
    alt_text: `${art.title} by Neelu Kanwaria`.slice(0, 1000),
    access_token: acc.access_token,
  });

  // Wait until Instagram has fetched and processed the photo.
  for (let i = 0; i < 15; i++) {
    const st = await igGet(String(container.id), { fields: "status_code", access_token: acc.access_token });
    if (st.status_code === "FINISHED") break;
    if (st.status_code === "ERROR" || st.status_code === "EXPIRED") throw new Error(`container ${st.status_code}`);
    await sleep(2000);
  }

  const posted = await igPost(`${acc.ig_user_id}/media_publish`, { creation_id: String(container.id), access_token: acc.access_token });
  const info = await igGet(String(posted.id), { fields: "permalink", access_token: acc.access_token });
  const permalink = String(info.permalink ?? "");

  if (permalink) {
    await db(`artworks?id=eq.${artworkId}`, { method: "PATCH", body: JSON.stringify({ instagram_url: permalink }) });
  }
  await saveAccount({ feed_cached_at: null }); // show the new post on the site straight away
  return permalink;
};

// ---------- entry ----------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });

  try {
    if (req.method === "GET") {
      const acc = await getAccount();
      if (!acc) return json(req, 200, { connected: false });
      const items = await getFeed(acc);
      return json(req, 200, { connected: true, username: acc.username, items }, { "Cache-Control": "public, max-age=300" });
    }

    if (req.method === "POST") {
      if (!(await isAdmin(req))) return json(req, 403, { error: "Only the artist can post to Instagram." });
      const body = await req.json().catch(() => ({}));
      const acc = await getAccount();
      if (!acc?.ig_user_id) return json(req, 409, { error: "Instagram is not connected yet." });
      const permalink = await publish(acc, String(body.artwork_id ?? ""));
      return json(req, 200, { permalink });
    }

    return json(req, 405, { error: "Method not allowed" });
  } catch (e) {
    console.error((e as Error).message);
    return json(req, 502, { error: "Instagram did not respond. Please try again in a minute." });
  }
});
