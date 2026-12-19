// Tiny Supabase client built on fetch (no extra dependency).
// Needs VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY and VITE_ADMIN_EMAIL in the environment.
import imgThreads from "@/assets/works/threads.jpg";
import imgThreadsSm from "@/assets/works/threads-sm.jpg";
import imgFaces54 from "@/assets/works/faces-54.jpg";
import imgFaces54Sm from "@/assets/works/faces-54-sm.jpg";
import imgCrowd from "@/assets/works/crowd.jpg";
import imgCrowdSm from "@/assets/works/crowd-sm.jpg";
import imgHeadRed from "@/assets/works/head-red.jpg";
import imgHeadRedSm from "@/assets/works/head-red-sm.jpg";
import imgSixFaces from "@/assets/works/six-faces.jpg";
import imgSixFacesSm from "@/assets/works/six-faces-sm.jpg";
import imgHeadWhite from "@/assets/works/head-white.jpg";
import imgHeadOchre from "@/assets/works/head-ochre.jpg";

export type ArtStatus = "available" | "reserved" | "sold";

export interface Artwork {
  id: string;
  title: string;
  description?: string;
  medium: string;
  size: string;
  year?: number | null;
  height_cm?: number | null;
  width_cm?: number | null;
  framing?: string;
  instagram_url?: string | null;
  image_w?: number | null;
  image_h?: number | null;
  price: number | null;
  status: ArtStatus;
  image_url: string;
  /** ~1000px copy for phones and thumbnails; the full photo is image_url. */
  image_sm_url?: string | null;
  image_path?: string | null;
  created_at?: string;
}

export type ArtworkInput = Omit<Artwork, "id" | "created_at">;

const SB_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, "");
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL as string | undefined;
const BUCKET = "artworks";
const SESSION_KEY = "neelu-studio-session";

export const isConfigured = Boolean(SB_URL && KEY);

export const MEDIUMS = [
  "Acrylic on Canvas",
  "Acrylic on Paper",
  "Charcoal on Paper",
  "Pour Painting",
  "Soft Pastels",
  "Pencil Drawing",
  "Mixed Media",
];

const IN = 2.54;
const A3 = { height_cm: 42, width_cm: 29.7 };

/**
 * Neelu's own works, bundled with the site. Shown whenever the database has no
 * paintings yet; from the studio she can copy them in with one tap, after which
 * the database is the only source and she can set prices or mark them sold.
 */
const r1 = (n?: number | null) => (n == null ? n : Math.round(n * 10) / 10);

export const CATALOGUE: Artwork[] = ([
  { id: "work-threads", title: "Threads", medium: "Charcoal on Paper", size: "", height_cm: 28 * IN, width_cm: 24 * IN, framing: "", description: "A field of tiny figures in white charcoal, crossed by coloured threads that meet at one dark centre.", price: null, status: "available", image_url: imgThreads, image_sm_url: imgThreadsSm, image_w: 1182, image_h: 1501 },
  { id: "work-faces-54", title: "Fifty-Four Faces", medium: "Acrylic on Canvas", size: "", height_cm: 22 * IN, width_cm: 24 * IN, framing: "", description: "Fifty-four small faces, each in its own colour and its own mood, set in rows on a dark ground.", price: null, status: "available", image_url: imgFaces54, image_sm_url: imgFaces54Sm, image_w: 1593, image_h: 1159 },
  { id: "work-crowd", title: "The Crowd", medium: "Charcoal on Paper", size: "A3", ...A3, framing: "", description: "Faces pressed together inside one oval, lit out of a black ground.", price: null, status: "available", image_url: imgCrowd, image_sm_url: imgCrowdSm, image_w: 934, image_h: 1220 },
  { id: "work-six-faces", title: "Six Faces", year: 2016, medium: "Acrylic on Paper", size: "", height_cm: 48 * IN, width_cm: 24 * IN, framing: "Framed", description: "Six faces drifting through layers of green, rose and ochre.", price: null, status: "available", image_url: imgSixFaces, image_sm_url: imgSixFacesSm, image_w: 690, image_h: 1276 },
  { id: "work-head-red", title: "Head in Red", medium: "Acrylic on Paper", size: "A3", ...A3, framing: "", description: "A head built from palette-knife strokes of red, black and white.", price: null, status: "available", image_url: imgHeadRed, image_sm_url: imgHeadRedSm, image_w: 1114, image_h: 1600 },
  { id: "work-head-white", title: "Head in White", medium: "Acrylic on Paper", size: "A3", ...A3, framing: "", description: "A single head in thick black and white paint, turned away into light.", price: null, status: "available", image_url: imgHeadWhite, image_w: 608, image_h: 1080 },
  { id: "work-head-ochre", title: "Ochre Head", medium: "Acrylic on Paper", size: "A3", ...A3, framing: "", description: "A quiet ochre face framed by a dark sweep of hair.", price: null, status: "available", image_url: imgHeadOchre, image_w: 770, image_h: 1080 },
] as Artwork[]).map((a) => ({ ...a, height_cm: r1(a.height_cm), width_cm: r1(a.width_cm) }));

/** @deprecated kept for older imports */
export const SAMPLE_ARTWORKS = CATALOGUE;

export const isCatalogue = (id: string) => id.startsWith("work-");

const SMALL_EDGE = 1000;

/** srcset offering the small copy and the full photo, when both exist. */
export const imgSrcSet = (a: Pick<Artwork, "image_url" | "image_sm_url" | "image_w" | "image_h">) => {
  if (!a.image_sm_url || !a.image_w || !a.image_h) return undefined;
  if (Math.max(a.image_w, a.image_h) <= SMALL_EDGE + 100) return undefined; // not worth a second file
  const s = SMALL_EDGE / Math.max(a.image_w, a.image_h);
  return `${a.image_sm_url} ${Math.round(a.image_w * s)}w, ${a.image_url} ${a.image_w}w`;
};

export const FRAMING = ["Unframed", "Framed", "Stretched canvas, ready to hang"];

/** "61 × 91 cm (24 × 36 in)" from height/width, else the free-text size. */
export const formatSize = (a: Pick<Artwork, "height_cm" | "width_cm" | "size">) => {
  const h = a.height_cm ? Number(a.height_cm) : 0;
  const w = a.width_cm ? Number(a.width_cm) : 0;
  if (h && w) {
    const inch = (n: number) => Math.round((n / 2.54) * 10) / 10;
    const paper = /^A[0-6]$/.test(a.size?.trim() ?? "") ? `, ${a.size.trim()}` : "";
    return `${h} × ${w} cm (${inch(h)} × ${inch(w)} in)${paper}`;
  }
  return a.size || "";
};

export const formatPrice = (p: number | null) =>
  p == null ? "Price on request" : `₹${p.toLocaleString("en-IN")}`;

// ---------- session ----------
// Auto-logout after 30 min of no activity, and always after 12 hours.
// On logout the refresh token is revoked on the server, so a stolen copy is useless.
const IDLE_LIMIT_MS = 30 * 60 * 1000;
const ABSOLUTE_LIMIT_MS = 12 * 60 * 60 * 1000;

interface Session {
  access_token: string;
  refresh_token: string;
  expires_at: number; // ms
  started_at: number; // ms
  last_active: number; // ms
}

const readSession = (): Session | null => {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
};

const writeSession = (s: Session) => {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
};

const clearLocal = () => {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
};

const isExpired = (s: Session) =>
  Date.now() - s.last_active > IDLE_LIMIT_MS || Date.now() - s.started_at > ABSOLUTE_LIMIT_MS;

const loadSession = (): Session | null => {
  const s = readSession();
  if (s && isExpired(s)) {
    void logout();
    return null;
  }
  return s;
};

const saveSession = (
  data: { access_token: string; refresh_token: string; expires_in: number },
  startedAt?: number,
  lastActive?: number,
) => {
  const now = Date.now();
  const s: Session = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: now + data.expires_in * 1000,
    started_at: startedAt ?? now,
    last_active: lastActive ?? now,
  };
  writeSession(s);
  return s;
};

export const hasSession = () => loadSession() !== null;

/** Call on taps/typing so the idle timer resets. */
export const touchSession = () => {
  const s = readSession();
  if (s && !isExpired(s)) writeSession({ ...s, last_active: Date.now() });
};

/** Revokes every session of this user on the server, then forgets it locally. */
export const logout = async () => {
  const s = readSession();
  clearLocal();
  if (!s || !isConfigured) return;
  await fetch(`${SB_URL}/auth/v1/logout?scope=global`, {
    method: "POST",
    headers: { apikey: KEY!, Authorization: `Bearer ${s.access_token}` },
  }).catch(() => undefined);
};

const refreshRequest = async (body: object, startedAt?: number, lastActive?: number) => {
  const res = await fetch(`${SB_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: KEY!, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Please log in again.");
  return saveSession(await res.json(), startedAt, lastActive);
};

// ---- One-time-code login by email (Supabase sends it via your SMTP, e.g. Resend) ----
export const sendLoginCode = async () => {
  const res = await fetch(`${SB_URL}/auth/v1/otp`, {
    method: "POST",
    headers: { apikey: KEY!, "Content-Type": "application/json" },
    body: JSON.stringify({ email: ADMIN_EMAIL, create_user: false }),
  });
  if (res.status === 429) throw new Error("Please wait a minute before asking for a new code.");
  if (!res.ok) throw new Error("The code could not be sent. Please try again in a minute.");
};

export const verifyLoginCode = async (code: string) => {
  const res = await fetch(`${SB_URL}/auth/v1/verify`, {
    method: "POST",
    headers: { apikey: KEY!, "Content-Type": "application/json" },
    body: JSON.stringify({ type: "email", email: ADMIN_EMAIL, token: code.trim() }),
  });
  if (res.status === 429) throw new Error("Too many tries. Please wait a few minutes.");
  if (!res.ok) throw new Error("That code is wrong or expired. Please try again.");
  return saveSession(await res.json());
};

const getToken = async (): Promise<string> => {
  const s = loadSession();
  if (!s) throw new Error("Please log in again.");
  if (Date.now() < s.expires_at - 60_000) return s.access_token;
  try {
    return (await refreshRequest({ refresh_token: s.refresh_token }, s.started_at, s.last_active)).access_token;
  } catch {
    await logout();
    throw new Error("Please log in again.");
  }
};

// ---------- data ----------
const headers = (token?: string) => ({
  apikey: KEY!,
  Authorization: `Bearer ${token ?? KEY}`,
  "Content-Type": "application/json",
});

/** Only what is in the database (the studio uses this). */
export const fetchStudioArtworks = async (): Promise<Artwork[]> => {
  const res = await fetch(`${SB_URL}/rest/v1/artworks?select=*&order=created_at.desc`, { headers: headers() });
  if (!res.ok) throw new Error("Could not load artworks");
  return res.json();
};

/** The public gallery: the database, or her bundled works until she adds any. */
export const fetchArtworks = async (): Promise<Artwork[]> => {
  if (!isConfigured) return CATALOGUE;
  const rows = await fetchStudioArtworks();
  return rows.length ? rows : CATALOGUE;
};

const titleKey = (t: string) => t.trim().toLowerCase();

/**
 * Copies her bundled works into the database (run once from the studio).
 * All photos are uploaded first, then every row is added in one request, so
 * visitors never see a half-finished set and a failure leaves nothing behind.
 */
export const importCatalogue = async (onStep?: (done: number, total: number) => void) => {
  // Oldest first so the gallery (newest first) keeps the catalogue order.
  const ordered = [...CATALOGUE].reverse();
  const uploaded: Awaited<ReturnType<typeof uploadImage>>[] = [];
  try {
    for (let i = 0; i < ordered.length; i++) {
      const res = await fetch(ordered[i].image_url);
      const blob = await res.blob();
      if (!res.ok || !blob.type.startsWith("image/")) throw new Error("A photo could not be read. Please try again.");
      uploaded.push(await uploadImage(new File([blob], `${ordered[i].id}.jpg`, { type: "image/jpeg" })));
      onStep?.(i + 1, ordered.length);
    }
    const rows = ordered.map(({ id: _id, image_url: _u, image_sm_url: _s, image_w: _w, image_h: _h, ...fields }, i) => ({
      ...fields,
      year: fields.year ?? null,
      ...uploaded[i],
    }));
    const res = await fetch(`${SB_URL}/rest/v1/artworks`, {
      method: "POST",
      headers: { ...headers(await getToken()), Prefer: "return=minimal" },
      body: JSON.stringify(rows),
    });
    if (!res.ok) throw new Error("Could not save. Please try again.");
  } catch (e) {
    await Promise.all(uploaded.map((u) => removeImage(u.image_path).catch(() => undefined)));
    throw e;
  }
};

export const createArtwork = async (input: ArtworkInput): Promise<Artwork> => {
  const res = await fetch(`${SB_URL}/rest/v1/artworks`, {
    method: "POST",
    headers: { ...headers(await getToken()), Prefer: "return=representation" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error("Could not save. Please try again.");
  const rows = (await res.json()) as Artwork[];
  return rows[0];
};

export const updateArtwork = async (id: string, patch: Partial<ArtworkInput>) => {
  const res = await fetch(`${SB_URL}/rest/v1/artworks?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: headers(await getToken()),
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error("Could not save. Please try again.");
};

export const deleteArtwork = async (art: Artwork) => {
  const token = await getToken();
  const res = await fetch(`${SB_URL}/rest/v1/artworks?id=eq.${encodeURIComponent(art.id)}`, {
    method: "DELETE",
    headers: headers(token),
  });
  if (!res.ok) throw new Error("Could not delete. Please try again.");
  if (art.image_path) await removeImage(art.image_path);
};

/** Deletes a photo and its small copy from storage (best effort). */
export const removeImage = async (path: string) => {
  const token = await getToken();
  const small = path.replace(/\.jpg$/, "-sm.jpg");
  await Promise.all(
    [path, small].map((p) =>
      fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${p}`, { method: "DELETE", headers: headers(token) }).catch(() => undefined),
    ),
  );
};

// Phone photos are huge — shrink to max 1600px JPEG before upload.
const shrinkImage = (file: File, max = 1600): Promise<{ blob: Blob; w: number | null; h: number | null }> =>
  new Promise((resolve) => {
    const img = new Image();
    const src = window.URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      window.URL.revokeObjectURL(src);
      canvas.toBlob((b) => resolve({ blob: b ?? file, w: canvas.width, h: canvas.height }), "image/jpeg", 0.85);
    };
    img.onerror = () => {
      window.URL.revokeObjectURL(src);
      resolve({ blob: file, w: null, h: null });
    };
    img.src = src;
  });

export const uploadImage = async (file: File) => {
  if (!file.type.startsWith("image/")) throw new Error("Please choose a photo.");
  const token = await getToken();
  const { blob, w, h } = await shrinkImage(file, 1600);
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const put = (p: string, body: Blob) =>
    fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${p}`, {
      method: "POST",
      headers: { apikey: KEY!, Authorization: `Bearer ${token}`, "Content-Type": "image/jpeg" },
      body,
    });
  const res = await put(path, blob);
  if (!res.ok) throw new Error("Photo upload failed. Please try again.");
  const url = (p: string) => `${SB_URL}/storage/v1/object/public/${BUCKET}/${p}`;
  // A lighter copy for phones; if it fails the full photo is used everywhere.
  let image_sm_url: string | null = null;
  if (w && h && Math.max(w, h) > SMALL_EDGE + 100) {
    const small = await shrinkImage(file, SMALL_EDGE);
    const smallPath = path.replace(/\.jpg$/, "-sm.jpg");
    if ((await put(smallPath, small.blob).catch(() => null))?.ok) image_sm_url = url(smallPath);
  }
  return { image_path: path, image_url: url(path), image_sm_url, image_w: w, image_h: h };
};

export const fetchArtwork = async (id: string): Promise<Artwork | null> => {
  if (isCatalogue(id)) {
    const bundled = CATALOGUE.find((a) => a.id === id) ?? null;
    if (!isConfigured || !bundled) return bundled;
    // Old links to a bundled work keep working after she imports it into the studio.
    const rows = await fetchStudioArtworks().catch(() => [] as Artwork[]);
    return rows.find((r) => titleKey(r.title) === titleKey(bundled.title)) ?? (rows.length ? null : bundled);
  }
  if (!isConfigured) return null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const res = await fetch(`${SB_URL}/rest/v1/artworks?select=*&id=eq.${id}`, { headers: headers() });
  if (!res.ok) throw new Error("Could not load artwork");
  const rows = (await res.json()) as Artwork[];
  return rows[0] ?? null;
};

// ---------- orders ----------
export type OrderStatus = "new" | "paid" | "shipped" | "cancelled";

export interface Order {
  id: string;
  artwork_id: string | null;
  artwork_title: string;
  amount: number | null;
  buyer_name: string;
  buyer_phone: string;
  buyer_email: string;
  address: string;
  message: string;
  status: OrderStatus;
  created_at: string;
}

export interface OrderRequest {
  artworkId: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  message: string;
}

/** Public: anyone can request to buy. Price comes from the database, not from here. */
export const placeOrder = async (o: OrderRequest) => {
  if (!isConfigured || isCatalogue(o.artworkId)) throw new Error("Online requests are not switched on for this work yet. Please use WhatsApp.");
  const res = await fetch(`${SB_URL}/rest/v1/rpc/place_order`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      p_artwork_id: o.artworkId,
      p_name: o.name,
      p_phone: o.phone,
      p_email: o.email,
      p_address: o.address,
      p_message: o.message,
    }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = body?.message as string | undefined;
    // Only show our own friendly messages; hide anything technical.
    if (res.status === 400 && msg && /available|requests|later|contact/i.test(msg)) throw new Error(msg);
    throw new Error("Please check your name and phone number and try again.");
  }
  const row = (Array.isArray(body) ? body[0] : body) as { order_id: string; amount: number | null; artwork_title: string };
  return row;
};

export const fetchOrders = async (): Promise<Order[]> => {
  const res = await fetch(`${SB_URL}/rest/v1/orders?select=*&order=created_at.desc&limit=200`, {
    headers: headers(await getToken()),
  });
  if (!res.ok) throw new Error("Could not load orders");
  return res.json();
};

export const updateOrder = async (id: string, status: OrderStatus) => {
  const res = await fetch(`${SB_URL}/rest/v1/orders?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: headers(await getToken()),
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Could not save. Please try again.");
};

export const statusLabel: Record<ArtStatus, string> = {
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
};

// ---------- Instagram (via the "instagram" server function; the token never reaches the browser) ----------
export interface InstagramPost {
  id: string;
  caption: string;
  image: string;
  permalink: string;
  type: string;
  timestamp?: string;
  likes?: number;
  comments?: number;
}
export interface InstagramFeed {
  connected: boolean;
  username?: string;
  items?: InstagramPost[];
}

export const fetchInstagramFeed = async (): Promise<InstagramFeed> => {
  if (!isConfigured) return { connected: false };
  const res = await fetch(`${SB_URL}/functions/v1/instagram`, { headers: { apikey: KEY! } });
  if (!res.ok) return { connected: false };
  return res.json();
};

/** Her login only: posts one artwork to her Instagram and returns the post's link. */
export const postToInstagram = async (artworkId: string): Promise<string> => {
  const res = await fetch(`${SB_URL}/functions/v1/instagram`, {
    method: "POST",
    headers: { apikey: KEY!, Authorization: `Bearer ${await getToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ artwork_id: artworkId }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? "Could not post to Instagram. Please try again.");
  return body.permalink as string;
};
