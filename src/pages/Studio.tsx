// "My Studio" — the only page Neelu uses. Big buttons, one password, nothing technical.
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Camera,
  Trash2,
  LogOut,
  ArrowLeft,
  Loader2,
  Phone,
  MessageCircle,
} from "lucide-react";
import { useArtworks } from "@/hooks/use-artworks";
import {
  Artwork,
  MEDIUMS,
  createArtwork,
  deleteArtwork,
  formatPrice,
  hasSession,
  isConfigured,
  logout,
  sendLoginCode,
  verifyLoginCode,
  OtpChannel,
  ArtStatus,
  Order,
  OrderStatus,
  fetchOrders,
  updateOrder,
  touchSession,
  updateArtwork,
  uploadImage,
} from "@/lib/artworks";

const big =
  "w-full rounded-xl border-2 border-border bg-background px-4 py-4 text-xl text-foreground focus:outline-none focus:border-primary";
const label = "block text-lg font-semibold text-foreground mb-2";
const btnPrimary =
  "w-full flex items-center justify-center gap-3 rounded-2xl bg-primary text-primary-foreground py-5 text-2xl font-semibold disabled:opacity-60";

const Hindi = ({ children }: { children: React.ReactNode }) => (
  <span className="block text-base font-normal opacity-80">{children}</span>
);

// ---------------- Login (code on WhatsApp, email as backup) ----------------
const Login = ({ onDone }: { onDone: () => void }) => {
  const [channel, setChannel] = useState<OtpChannel | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (c: OtpChannel) => {
    setBusy(true);
    setError("");
    try {
      await sendLoginCode(c);
      setChannel(c);
      setCode("");
    } catch (err) {
      setError(
        (err as Error).message +
          (c === "whatsapp" ? " Try the email button below." : ""),
      );
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!channel) return;
    setBusy(true);
    setError("");
    try {
      await verifyLoginCode(channel, code);
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6 pt-10">
      <h1 className="font-display text-4xl font-bold text-center">My Studio</h1>

      {!channel ? (
        <>
          <button
            onClick={() => send("whatsapp")}
            className={btnPrimary}
            disabled={busy}
          >
            {busy ? (
              <Loader2 className="animate-spin" />
            ) : (
              <span>
                Send code to my WhatsApp
                <Hindi>WhatsApp पर कोड भेजें</Hindi>
              </span>
            )}
          </button>
          <button
            onClick={() => send("email")}
            disabled={busy}
            className="w-full py-4 text-xl underline text-primary"
          >
            Send code to my email instead
          </button>
        </>
      ) : (
        <form onSubmit={verify} className="space-y-6">
          <p className="text-xl text-center">
            {channel === "whatsapp"
              ? "We sent a code to your WhatsApp."
              : "We sent a code to your email."}
            <Hindi>
              {channel === "whatsapp"
                ? "आपके WhatsApp पर कोड भेजा है।"
                : "आपके ईमेल पर कोड भेजा है।"}
            </Hindi>
          </p>
          <div>
            <label className={label} htmlFor="code">
              Enter the code <Hindi>कोड लिखें</Hindi>
            </label>
            <input
              id="code"
              className={`${big} text-center tracking-[0.5em] text-3xl`}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6,10}"
              maxLength={10}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              autoFocus
              required
            />
          </div>
          <button className={btnPrimary} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : "Open"}
          </button>
          <button
            type="button"
            onClick={() => setChannel(null)}
            className="w-full py-3 text-lg underline text-muted-foreground"
          >
            Didn't get it? Send again
          </button>
        </form>
      )}
      {error && <p className="text-xl text-destructive text-center">{error}</p>}
    </div>
  );
};

// ---------------- Add / edit form ----------------
const ArtworkForm = ({
  art,
  onClose,
}: {
  art: Artwork | null;
  onClose: () => void;
}) => {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(art?.image_url ?? "");
  const [title, setTitle] = useState(art?.title ?? "");
  const [price, setPrice] = useState(
    art?.price != null ? String(art.price) : "",
  );
  const [medium, setMedium] = useState(art?.medium ?? MEDIUMS[0]);
  const [size, setSize] = useState(art?.size ?? "");
  const [status, setStatus] = useState<ArtStatus>(art?.status ?? "available");
  const [description, setDescription] = useState(art?.description ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pick = (f: File | undefined) => {
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const save = async () => {
    if (!preview) {
      setError("Please choose a photo first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const fields = {
        title: title.trim() || "Untitled",
        price: price.trim() ? Number(price.replace(/[^\d]/g, "")) : null,
        medium,
        size: size.trim(),
        description: description.trim(),
        status,
      };
      const img = file ? await uploadImage(file) : null;
      if (art) {
        await updateArtwork(art.id, img ? { ...fields, ...img } : fields);
      } else {
        await createArtwork({ ...fields, ...img! });
      }
      await qc.invalidateQueries({ queryKey: ["artworks"] });
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!art || !window.confirm("Delete this painting from the website?"))
      return;
    setBusy(true);
    try {
      await deleteArtwork(art);
      await qc.invalidateQueries({ queryKey: ["artworks"] });
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <button
        onClick={onClose}
        className="flex items-center gap-2 text-xl text-muted-foreground"
      >
        <ArrowLeft /> Back
      </button>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => pick(e.target.files?.[0])}
      />
      <button
        onClick={() => fileRef.current?.click()}
        className="w-full rounded-2xl border-4 border-dashed border-border bg-secondary/50 overflow-hidden flex flex-col items-center justify-center min-h-[260px] text-xl text-muted-foreground"
      >
        {preview ? (
          <img
            src={preview}
            alt=""
            className="w-full max-h-[420px] object-contain"
          />
        ) : (
          <>
            <Camera size={56} className="mb-3" />
            Tap to choose photo
            <Hindi>फोटो चुनें</Hindi>
          </>
        )}
      </button>
      {preview && (
        <button
          onClick={() => fileRef.current?.click()}
          className="w-full text-xl underline text-primary"
        >
          Change photo
        </button>
      )}

      <div>
        <label className={label}>
          Price in ₹ <Hindi>कीमत (खाली छोड़ें = "Price on request")</Hindi>
        </label>
        <input
          inputMode="numeric"
          className={big}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="e.g. 25000"
        />
      </div>

      <div>
        <label className={label}>
          Status <Hindi>उपलब्ध / रिज़र्व / बिक गई</Hindi>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ["available", "Available", "bg-gallery-available text-white"],
              ["reserved", "Reserved", "bg-gallery-gold text-foreground"],
              ["sold", "Sold", "bg-gallery-sold text-white"],
            ] as const
          ).map(([value, text, active]) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatus(value)}
              className={`rounded-xl py-4 text-lg font-semibold border-2 ${status === value ? `${active} border-transparent` : "border-border"}`}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={label}>
          Name of painting <Hindi>पेंटिंग का नाम</Hindi>
        </label>
        <input
          className={big}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Untitled"
        />
      </div>

      <div>
        <label className={label}>
          Medium <Hindi>माध्यम</Hindi>
        </label>
        <select
          className={big}
          value={medium}
          onChange={(e) => setMedium(e.target.value)}
        >
          {[...new Set([...MEDIUMS, medium])].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={label}>
          About this painting (optional) <Hindi>पेंटिंग के बारे में</Hindi>
        </label>
        <textarea
          className={`${big} resize-none`}
          rows={3}
          maxLength={1000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div>
        <label className={label}>
          Size (optional) <Hindi>साइज़</Hindi>
        </label>
        <input
          className={big}
          value={size}
          onChange={(e) => setSize(e.target.value)}
          placeholder='e.g. 24" × 36"'
        />
      </div>

      {error && <p className="text-xl text-destructive">{error}</p>}

      <button onClick={save} className={btnPrimary} disabled={busy}>
        {busy ? (
          <Loader2 className="animate-spin" />
        ) : (
          <>
            Save <span className="text-lg opacity-80">सेव करें</span>
          </>
        )}
      </button>

      {art && (
        <button
          onClick={remove}
          disabled={busy}
          className="w-full flex items-center justify-center gap-2 py-4 text-xl text-destructive"
        >
          <Trash2 /> Delete painting
        </button>
      )}
    </div>
  );
};

// ---------------- Orders ----------------
const orderStatusText: Record<OrderStatus, string> = {
  new: "New",
  paid: "Paid",
  shipped: "Sent",
  cancelled: "Cancelled",
};

const Orders = () => {
  const qc = useQueryClient();
  const {
    data: orders = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["orders"],
    queryFn: fetchOrders,
    refetchInterval: 60_000,
  });
  const [busyId, setBusyId] = useState("");

  const set = async (o: Order, status: OrderStatus) => {
    if (status === "cancelled" && !window.confirm("Cancel this order?")) return;
    setBusyId(o.id);
    try {
      await updateOrder(o.id, status);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["orders"] }),
        qc.invalidateQueries({ queryKey: ["artworks"] }),
      ]);
    } catch (err) {
      window.alert((err as Error).message);
    } finally {
      setBusyId("");
    }
  };

  if (isLoading) return <Loader2 className="mx-auto animate-spin" size={40} />;
  if (error)
    return (
      <p className="text-xl text-destructive">{(error as Error).message}</p>
    );
  if (orders.length === 0)
    return (
      <p className="text-xl text-center text-muted-foreground py-10">
        No orders yet. <Hindi>अभी कोई ऑर्डर नहीं</Hindi>
      </p>
    );

  return (
    <div className="space-y-4">
      {orders.map((o) => {
        const phone = o.buyer_phone.replace(/[^\d+]/g, "");
        const wa = phone.replace(/^\+/, "").replace(/^(\d{10})$/, "91$1");
        return (
          <div
            key={o.id}
            className={`rounded-2xl border-2 p-4 space-y-3 ${o.status === "new" ? "border-primary" : "border-border"}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xl font-semibold">{o.artwork_title}</p>
                <p className="text-lg">{formatPrice(o.amount)}</p>
              </div>
              <span className="rounded-full bg-secondary px-3 py-1 text-base font-semibold">
                {orderStatusText[o.status]}
              </span>
            </div>
            <div className="text-lg">
              <p className="font-semibold">{o.buyer_name}</p>
              <p>{o.buyer_phone}</p>
              {o.buyer_email && <p className="break-all">{o.buyer_email}</p>}
              {o.address && (
                <p className="text-muted-foreground whitespace-pre-line">
                  {o.address}
                </p>
              )}
              {o.message && (
                <p className="text-muted-foreground italic whitespace-pre-line">
                  “{o.message}”
                </p>
              )}
              <p className="text-sm text-muted-foreground mt-1">
                {new Date(o.created_at).toLocaleString("en-IN")} · Ref{" "}
                {o.id.slice(0, 8).toUpperCase()}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`tel:${phone}`}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-border py-3 text-lg font-semibold"
              >
                <Phone size={20} /> Call
              </a>
              <a
                href={`https://wa.me/${wa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] text-white py-3 text-lg font-semibold"
              >
                <MessageCircle size={20} /> WhatsApp
              </a>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["paid", "Paid ✓"],
                  ["shipped", "Sent"],
                  ["cancelled", "Cancel"],
                ] as const
              ).map(([st, text]) => (
                <button
                  key={st}
                  disabled={busyId === o.id || o.status === st}
                  onClick={() => set(o, st)}
                  className={`rounded-xl py-3 text-lg font-semibold border-2 disabled:opacity-50 ${o.status === st ? "bg-secondary border-transparent" : "border-border"}`}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      <p className="text-base text-muted-foreground text-center">
        Marking “Paid” also marks the painting as Sold.
      </p>
    </div>
  );
};

// ---------------- Main ----------------
const Studio = () => {
  const [loggedIn, setLoggedIn] = useState(hasSession());
  const [editing, setEditing] = useState<Artwork | "new" | null>(null);
  const [tab, setTab] = useState<"paintings" | "orders">("paintings");
  const { data: orderCount = 0 } = useQuery({
    queryKey: ["orders"],
    queryFn: fetchOrders,
    enabled: loggedIn && isConfigured,
    refetchInterval: 60_000,
    select: (o: Order[]) => o.filter((x) => x.status === "new").length,
  });
  const { data: artworks = [], isLoading } = useArtworks();

  // Keep this page out of search engines.
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  // Any tap or keypress counts as activity; check every 20 s for the auto-logout.
  useEffect(() => {
    if (!loggedIn) return;
    const onActivity = () => touchSession();
    const events = ["pointerdown", "keydown", "scroll"] as const;
    events.forEach((e) =>
      window.addEventListener(e, onActivity, { passive: true }),
    );
    const timer = window.setInterval(() => {
      if (!hasSession()) {
        setEditing(null);
        setLoggedIn(false);
      }
    }, 20_000);
    return () => {
      events.forEach((e) => window.removeEventListener(e, onActivity));
      window.clearInterval(timer);
    };
  }, [loggedIn]);

  if (!isConfigured) {
    return (
      <div className="min-h-screen p-8 text-xl text-center">
        The studio is not connected yet. See <code>SETUP.md</code> in the
        project.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-4 py-6 font-body">
      {!loggedIn ? (
        <Login onDone={() => setLoggedIn(true)} />
      ) : editing ? (
        <ArtworkForm
          art={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      ) : (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-3xl font-bold">My Studio</h1>
            <a href="/" className="text-lg text-primary underline">
              View website
            </a>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-secondary p-1">
            {(
              [
                ["paintings", "Paintings"],
                ["orders", "Orders"],
              ] as const
            ).map(([t, text]) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-xl py-3 text-xl font-semibold ${tab === t ? "bg-background shadow" : "text-muted-foreground"}`}
              >
                {text}
                {t === "orders" && orderCount > 0 && (
                  <span className="ml-2 inline-flex items-center justify-center min-w-7 h-7 px-2 rounded-full bg-primary text-primary-foreground text-base">
                    {orderCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          {tab === "orders" ? (
            <Orders />
          ) : (
            <>
              <button onClick={() => setEditing("new")} className={btnPrimary}>
                <Plus size={32} />
                <span>
                  Add New Painting
                  <Hindi>नई पेंटिंग जोड़ें</Hindi>
                </span>
              </button>

              <p className="text-lg text-muted-foreground text-center">
                Tap a painting to change price or mark it sold.
              </p>

              {isLoading && (
                <Loader2 className="mx-auto animate-spin" size={40} />
              )}

              <div className="grid grid-cols-2 gap-4">
                {artworks.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setEditing(a)}
                    className="text-left rounded-2xl overflow-hidden border-2 border-border bg-card"
                  >
                    <img
                      src={a.image_url}
                      alt={a.title}
                      className="w-full aspect-square object-cover"
                      loading="lazy"
                    />
                    <div className="p-3">
                      <p className="text-lg font-semibold truncate">
                        {a.title}
                      </p>
                      <p
                        className={`text-lg ${a.status === "sold" ? "text-gallery-sold font-semibold" : a.status === "reserved" ? "font-semibold" : "text-foreground"}`}
                      >
                        {a.status === "sold"
                          ? "SOLD"
                          : a.status === "reserved"
                            ? "RESERVED"
                            : formatPrice(a.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          <button
            onClick={() => {
              void logout();
              setLoggedIn(false);
            }}
            className="w-full flex items-center justify-center gap-2 py-4 text-lg text-muted-foreground"
          >
            <LogOut size={20} /> Log out
          </button>
        </div>
      )}
    </div>
  );
};

export default Studio;
