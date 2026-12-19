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
import { homeHref } from "@/lib/paths";
import { useInstagram } from "@/hooks/use-instagram";
import {
  Artwork,
  MEDIUMS,
  FRAMING,
  createArtwork,
  CATALOGUE,
  fetchStudioArtworks,
  importCatalogue,
  missingFromCatalogue,
  removeImage,
  deleteArtwork,
  formatPrice,
  hasSession,
  isConfigured,
  logout,
  sendLoginCode,
  verifyLoginCode,
  ArtStatus,
  Order,
  OrderStatus,
  fetchOrders,
  updateOrder,
  touchSession,
  updateArtwork,
  postToInstagram,
  uploadImage,
} from "@/lib/artworks";

const big =
  "w-full rounded-md border-2 border-input bg-card px-4 py-4 text-xl text-foreground focus:outline-none focus:border-primary";
const label = "block text-lg font-semibold text-foreground mb-2";
const btnPrimary =
  "w-full flex items-center justify-center gap-3 rounded-lg bg-primary text-primary-foreground py-5 text-2xl font-semibold disabled:opacity-60";

const Hindi = ({ children }: { children: React.ReactNode }) => (
  <span className="block text-lg font-normal">{children}</span>
);

// ---------------- Login (one-time code sent to her email) ----------------
const Login = ({ onDone }: { onDone: () => void }) => {
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    setError("");
    try {
      await sendLoginCode();
      setSent(true);
      setCode("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await verifyLoginCode(code);
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-8 pt-16">
      <div className="text-center space-y-2">
        <p className="font-display text-2xl text-muted-foreground">
          Neelu Kanwaria
        </p>
        <h1 className="font-display text-5xl">My Studio</h1>
      </div>
      {!sent && (
        <p className="text-xl text-center">
          We will send a code to your email.
          <Hindi>हम आपके ईमेल पर एक कोड भेजेंगे।</Hindi>
        </p>
      )}

      {!sent ? (
        <button onClick={send} className={btnPrimary} disabled={busy}>
          {busy ? (
            <Loader2 className="animate-spin" />
          ) : (
            <span>
              Send me a login code
              <Hindi>मेरे ईमेल पर कोड भेजें</Hindi>
            </span>
          )}
        </button>
      ) : (
        <form onSubmit={verify} className="space-y-6">
          <p className="text-xl text-center">
            Open your email and type the code here.
            <Hindi>अपना ईमेल खोलें और कोड यहाँ लिखें।</Hindi>
          </p>
          <div>
            <label className={label} htmlFor="code">
              Code <Hindi>कोड</Hindi>
            </label>
            <input
              id="code"
              className={`${big} text-center tracking-[0.4em] text-3xl`}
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
            {busy ? <Loader2 className="animate-spin" /> : "Open my studio"}
          </button>
          <button
            type="button"
            onClick={send}
            disabled={busy}
            className="w-full py-3 text-lg underline text-muted-foreground"
          >
            Didn't get it? Send a new code
          </button>
        </form>
      )}
      {error && <p className="text-xl text-destructive text-center">{error}</p>}
      <p className="text-center pt-6">
        <a
          href={homeHref()}
          className="text-lg underline text-muted-foreground"
        >
          View website
        </a>
      </p>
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
  const [heightCm, setHeightCm] = useState(
    art?.height_cm ? String(art.height_cm) : "",
  );
  const [widthCm, setWidthCm] = useState(
    art?.width_cm ? String(art.width_cm) : "",
  );
  const [year, setYear] = useState(art?.year ? String(art.year) : "");
  const [framing, setFraming] = useState(art?.framing ?? "");
  const [status, setStatus] = useState<ArtStatus>(art?.status ?? "available");
  const [savedId, setSavedId] = useState<string | null>(null);
  const { data: ig } = useInstagram();
  const igConnected = Boolean(ig?.connected);
  const [igUrl, setIgUrl] = useState(art?.instagram_url ?? "");
  const [shareIg, setShareIg] = useState(!art);
  const [igBusy, setIgBusy] = useState(false);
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
    const cleaned = price.replace(/[,₹\s]/g, "");
    const parsedPrice = cleaned ? Math.round(Number(cleaned)) : null;
    if (
      parsedPrice !== null &&
      (!Number.isFinite(parsedPrice) || parsedPrice <= 0)
    ) {
      setError(
        "Please write the price in numbers only, like 25000. Leave it empty for “Price on request”.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      const fields = {
        title: title.trim() || "Untitled",
        price: parsedPrice,
        medium,
        size: size.trim(),
        height_cm: heightCm ? Number(heightCm) : null,
        width_cm: widthCm ? Number(widthCm) : null,
        year: year ? Number(year) : null,
        framing,
        description: description.trim(),
        status,
      };
      const img = file ? await uploadImage(file) : null;
      // savedId: set once a new painting exists, so pressing Save again never makes a copy.
      let id = art?.id ?? savedId;
      if (id) {
        await updateArtwork(id, img ? { ...fields, ...img } : fields);
        // The old photo is no longer used once a new one is saved.
        if (img && art?.image_path && art.image_path !== img.image_path) void removeImage(art.image_path);
      } else {
        id = (await createArtwork({ ...fields, ...img! })).id;
        setSavedId(id);
      }
      if (file) setFile(null);
      await qc.invalidateQueries({ queryKey: ["artworks"] });

      if (shareIg && !igUrl) {
        setIgBusy(true);
        try {
          const link = await postToInstagram(id);
          setIgUrl(link);
          await qc.invalidateQueries({ queryKey: ["instagram"] });
        } catch (err) {
          setError(
            `Painting saved. Instagram post did not work: ${(err as Error).message}`,
          );
          return;
        } finally {
          setIgBusy(false);
        }
      }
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
        className="w-full rounded-lg border-4 border-dashed border-border bg-secondary/50 overflow-hidden flex flex-col items-center justify-center min-h-[260px] text-xl text-muted-foreground"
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
        <label className={label} htmlFor="f-price">
          Price in ₹ <Hindi>कीमत (खाली छोड़ें = "Price on request")</Hindi>
        </label>
        <input
          id="f-price"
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
              className={`rounded-md py-4 text-lg font-semibold border-2 ${status === value ? `${active} border-transparent` : "border-border"}`}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={label} htmlFor="f-title">
          Name of painting <Hindi>पेंटिंग का नाम</Hindi>
        </label>
        <input
          id="f-title"
          className={big}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Untitled"
        />
      </div>

      <div>
        <label className={label} htmlFor="f-medium">
          Medium <Hindi>माध्यम</Hindi>
        </label>
        <select
          id="f-medium"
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
        <label className={label} htmlFor="f-desc">
          About this painting (optional) <Hindi>पेंटिंग के बारे में</Hindi>
        </label>
        <textarea
          id="f-desc"
          className={`${big} resize-none`}
          rows={3}
          maxLength={1000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div>
        <label className={label}>
          Size in cm (optional) <Hindi>साइज़ (सेमी में)</Hindi>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <input
            inputMode="decimal"
            className={big}
            value={heightCm}
            onChange={(e) => setHeightCm(e.target.value.replace(/[^\d.]/g, ""))}
            placeholder="Height"
            aria-label="Height in cm"
          />
          <input
            inputMode="decimal"
            className={big}
            value={widthCm}
            onChange={(e) => setWidthCm(e.target.value.replace(/[^\d.]/g, ""))}
            placeholder="Width"
            aria-label="Width in cm"
          />
        </div>
        {!heightCm && size && (
          <p className="mt-2 text-base text-muted-foreground">
            Old size: {size}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="year">
            Year <Hindi>साल</Hindi>
          </label>
          <input
            id="year"
            inputMode="numeric"
            maxLength={4}
            className={big}
            value={year}
            onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))}
            placeholder="2026"
          />
        </div>
        <div>
          <label className={label} htmlFor="framing">
            Frame <Hindi>फ्रेम</Hindi>
          </label>
          <select
            id="framing"
            className={big}
            value={framing}
            onChange={(e) => setFraming(e.target.value)}
          >
            <option value="">—</option>
            {[...new Set([...FRAMING, framing].filter(Boolean))].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </div>
      </div>

      {igConnected && (
        <div className="rounded-md border-2 border-input bg-card p-4">
          {igUrl ? (
            <p className="text-lg">
              On Instagram ✓{" "}
              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-primary"
              >
                See the post
              </a>
            </p>
          ) : (
            <label className="flex items-center gap-4 text-xl cursor-pointer">
              <input
                type="checkbox"
                className="w-7 h-7 accent-[hsl(var(--primary))]"
                checked={shareIg}
                onChange={(e) => setShareIg(e.target.checked)}
              />
              <span>
                Also post on Instagram
                <Hindi>Instagram पर भी डालें</Hindi>
              </span>
            </label>
          )}
        </div>
      )}

      {error && <p className="text-xl text-destructive">{error}</p>}

      <button onClick={save} className={btnPrimary} disabled={busy}>
        {busy ? (
          <>
            <Loader2 className="animate-spin" />
            {igBusy && <span className="text-xl">Posting to Instagram…</span>}
          </>
        ) : (
          <>
            Save <span className="text-lg">सेव करें</span>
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

// ---------------- First run: copy her bundled paintings in ----------------
const IMPORT_DONE_KEY = "neelu-studio-catalogue-imported";

const ImportCatalogue = ({ rows }: { rows: Artwork[] }) => {
  const qc = useQueryClient();
  const [done, setDone] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [finished, setFinished] = useState(() => {
    try {
      return localStorage.getItem(IMPORT_DONE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const missing = missingFromCatalogue(rows);
  // Shown until all her bundled paintings are in the studio once. If she later
  // deletes one on purpose, it does not come back.
  if (finished || missing.length === 0) return null;
  const partly = missing.length < CATALOGUE.length;

  const run = async () => {
    setBusy(true);
    setError("");
    setDone(0);
    try {
      await importCatalogue(missing, (n) => setDone(n));
      try {
        localStorage.setItem(IMPORT_DONE_KEY, "1");
      } catch {
        /* private mode: the card simply hides once nothing is missing */
      }
      setFinished(true);
    } catch (e) {
      setError(`${e instanceof Error ? e.message : "Something went wrong."} Tap the button again to add the rest.`);
    } finally {
      setBusy(false);
      await qc.invalidateQueries({ queryKey: ["artworks"] });
    }
  };
  return (
    <div className="rounded-lg border-2 border-primary bg-card p-5 space-y-4 text-center">
      <p className="text-xl font-semibold">
        {partly ? `${missing.length} of your paintings are not here yet.` : `Your ${CATALOGUE.length} paintings are on the website.`}
        <Hindi>{partly ? `आपकी ${missing.length} पेंटिंग अभी यहाँ नहीं हैं।` : `आपकी ${CATALOGUE.length} पेंटिंग वेबसाइट पर हैं।`}</Hindi>
      </p>
      <p className="text-lg text-muted-foreground">
        Tap below once to bring them here, so you can add prices and mark them sold.
        <Hindi>एक बार नीचे दबाएँ, फिर आप कीमत लिख सकेंगी।</Hindi>
      </p>
      <div className="flex justify-center gap-2" aria-hidden="true">
        {missing.slice(0, 5).map((a) => (
          <img key={a.id} src={a.image_sm_url ?? a.image_url} alt="" className="w-12 h-12 object-cover rounded" />
        ))}
      </div>
      {error && <p className="text-xl text-destructive">{error}</p>}
      <button onClick={run} disabled={busy} className={btnPrimary}>
        {busy ? (
          <>
            <Loader2 className="animate-spin" /> {done} / {missing.length}
          </>
        ) : (
          <>
            Bring my paintings <span className="text-lg">पेंटिंग लाएँ</span>
          </>
        )}
      </button>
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
        const wa = phone
          .replace(/^\+/, "")
          .replace(/^0+/, "")
          .replace(/^(\d{10})$/, "91$1");
        return (
          <div
            key={o.id}
            className={`rounded-lg border-2 p-4 space-y-3 ${o.status === "new" ? "border-primary" : "border-border"}`}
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
                className="flex items-center justify-center gap-2 rounded-md border-2 border-border py-3 text-lg font-semibold"
              >
                <Phone size={20} /> Call
              </a>
              <a
                href={`https://wa.me/${wa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-md bg-[#25D366] text-white py-3 text-lg font-semibold"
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
                  className={`rounded-md py-3 text-lg font-semibold border-2 disabled:opacity-50 ${o.status === st ? "bg-secondary border-transparent" : "border-border"}`}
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
  const { data: artworks = [], isLoading, isSuccess } = useQuery({
    queryKey: ["artworks", "studio"],
    queryFn: fetchStudioArtworks,
    enabled: loggedIn && isConfigured,
  });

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
            <a href={homeHref()} className="text-lg text-primary underline">
              View website
            </a>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-lg bg-secondary p-1">
            {(
              [
                ["paintings", "Paintings"],
                ["orders", "Orders"],
              ] as const
            ).map(([t, text]) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-md py-3 text-xl font-semibold ${tab === t ? "bg-background shadow" : "text-muted-foreground"}`}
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
              {isSuccess && <ImportCatalogue rows={artworks} />}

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
                    className="text-left rounded-lg overflow-hidden border-2 border-border bg-card"
                  >
                    <img
                      src={a.image_sm_url ?? a.image_url}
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
