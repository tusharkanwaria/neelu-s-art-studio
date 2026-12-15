// Tiny Supabase client built on fetch (no extra dependency).
// Needs VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY and VITE_ADMIN_EMAIL in the environment.
import artwork1 from "@/assets/artwork-1.jpg";
import artwork3 from "@/assets/artwork-3.jpg";
import artwork4 from "@/assets/artwork-4.jpg";
import artwork8 from "@/assets/artwork-8.jpg";

export type ArtStatus = "available" | "reserved" | "sold";

export interface Artwork {
  id: string;
  title: string;
  description?: string;
  medium: string;
  size: string;
  price: number | null;
  status: ArtStatus;
  image_url: string;
  image_path?: string | null;
  created_at?: string;
}

export type ArtworkInput = Omit<Artwork, "id" | "created_at">;

const SB_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, "");
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL as string | undefined;
export const ADMIN_PHONE = import.meta.env.VITE_ADMIN_PHONE as string | undefined;
const BUCKET = "artworks";
const SESSION_KEY = "neelu-studio-session";

export const isConfigured = Boolean(SB_URL && KEY);

export const MEDIUMS = [
  "Acrylic on Canvas",
  "Pour Painting",
  "Charcoal on Paper",
  "Soft Pastels",
  "Pencil Drawing",
  "Mixed Media",
];

// Shown only until the real database is connected.
export const SAMPLE_ARTWORKS: Artwork[] = [
  { id: "s1", title: "Sample Artwork", medium: "Acrylic on Canvas", size: '24" × 36"', price: 45000, status: "available", image_url: artwork1 },
  { id: "s2", title: "Sample Artwork", medium: "Pour Painting", size: '30" × 30"', price: 55000, status: "available", image_url: artwork3 },
  { id: "s3", title: "Sample Artwork", medium: "Charcoal on Paper", size: '16" × 20"', price: 18000, status: "sold", image_url: artwork4 },
  { id: "s4", title: "Sample Artwork", medium: "Soft Pastels", size: '22" × 30"', price: 22000, status: "available", image_url: artwork8 },
];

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

const saveSession = (data: { access_token: string; refresh_token: string; expires_in: number }, startedAt?: number) => {
  const now = Date.now();
  const s: Session = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: now + data.expires_in * 1000,
    started_at: startedAt ?? now,
    last_active: now,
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

const refreshRequest = async (body: object, startedAt?: number) => {
  const res = await fetch(`${SB_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: KEY!, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Please log in again.");
  return saveSession(await res.json(), startedAt);
};

// ---- One-time-code login (WhatsApp first, email as backup) ----
export type OtpChannel = "whatsapp" | "email";

export const sendLoginCode = async (channel: OtpChannel) => {
  const body =
    channel === "whatsapp"
      ? { phone: ADMIN_PHONE, create_user: false, channel: "sms" }
      : { email: ADMIN_EMAIL, create_user: false };
  const res = await fetch(`${SB_URL}/auth/v1/otp`, {
    method: "POST",
    headers: { apikey: KEY!, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.status === 429) throw new Error("Please wait a minute before asking for a new code.");
  if (!res.ok) throw new Error(channel === "whatsapp" ? "Could not send WhatsApp code." : "Could not send email code.");
};

export const verifyLoginCode = async (channel: OtpChannel, code: string) => {
  const body =
    channel === "whatsapp"
      ? { type: "sms", phone: ADMIN_PHONE, token: code.trim() }
      : { type: "email", email: ADMIN_EMAIL, token: code.trim() };
  const res = await fetch(`${SB_URL}/auth/v1/verify`, {
    method: "POST",
    headers: { apikey: KEY!, "Content-Type": "application/json" },
    body: JSON.stringify(body),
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
    return (await refreshRequest({ refresh_token: s.refresh_token }, s.started_at)).access_token;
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

export const fetchArtworks = async (): Promise<Artwork[]> => {
  if (!isConfigured) return SAMPLE_ARTWORKS;
  const res = await fetch(`${SB_URL}/rest/v1/artworks?select=*&order=created_at.desc`, { headers: headers() });
  if (!res.ok) throw new Error("Could not load artworks");
  return res.json();
};

export const createArtwork = async (input: ArtworkInput) => {
  const res = await fetch(`${SB_URL}/rest/v1/artworks`, {
    method: "POST",
    headers: { ...headers(await getToken()), Prefer: "return=representation" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error("Could not save. Please try again.");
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
  if (art.image_path) {
    await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${art.image_path}`, {
      method: "DELETE",
      headers: headers(token),
    }).catch(() => undefined);
  }
};

// Phone photos are huge — shrink to max 1600px JPEG before upload.
const shrinkImage = (file: File): Promise<Blob> =>
  new Promise((resolve) => {
    const img = new Image();
    const src = window.URL.createObjectURL(file);
    img.onload = () => {
      const max = 1600;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      window.URL.revokeObjectURL(src);
      canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.85);
    };
    img.onerror = () => {
      window.URL.revokeObjectURL(src);
      resolve(file);
    };
    img.src = src;
  });

export const uploadImage = async (file: File) => {
  if (!file.type.startsWith("image/")) throw new Error("Please choose a photo.");
  const token = await getToken();
  const blob = await shrinkImage(file);
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const res = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${path}`, {
    method: "POST",
    headers: { apikey: KEY!, Authorization: `Bearer ${token}`, "Content-Type": "image/jpeg" },
    body: blob,
  });
  if (!res.ok) throw new Error("Photo upload failed. Please try again.");
  return { image_path: path, image_url: `${SB_URL}/storage/v1/object/public/${BUCKET}/${path}` };
};

export const fetchArtwork = async (id: string): Promise<Artwork | null> => {
  if (!isConfigured) return SAMPLE_ARTWORKS.find((a) => a.id === id) ?? null;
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
  if (!isConfigured) throw new Error("Online orders are not switched on yet. Please use WhatsApp.");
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
