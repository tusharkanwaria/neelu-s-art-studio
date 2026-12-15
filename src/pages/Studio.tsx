// "My Studio" — the only page Neelu uses. Big buttons, one password, nothing technical.
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Camera, Trash2, LogOut, ArrowLeft, Loader2 } from "lucide-react";
import { useArtworks } from "@/hooks/use-artworks";
import {
  Artwork,
  MEDIUMS,
  createArtwork,
  deleteArtwork,
  formatPrice,
  hasSession,
  isConfigured,
  login,
  logout,
  touchSession,
  updateArtwork,
  uploadImage,
} from "@/lib/artworks";

const big = "w-full rounded-xl border-2 border-border bg-background px-4 py-4 text-xl text-foreground focus:outline-none focus:border-primary";
const label = "block text-lg font-semibold text-foreground mb-2";
const btnPrimary = "w-full flex items-center justify-center gap-3 rounded-2xl bg-primary text-primary-foreground py-5 text-2xl font-semibold disabled:opacity-60";

const Hindi = ({ children }: { children: React.ReactNode }) => (
  <span className="block text-base font-normal opacity-80">{children}</span>
);

// ---------------- Login ----------------
const Login = ({ onDone }: { onDone: () => void }) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(password);
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-md mx-auto space-y-6 pt-10">
      <h1 className="font-display text-4xl font-bold text-center">My Studio</h1>
      <div>
        <label className={label} htmlFor="pw">
          Password <Hindi>पासवर्ड</Hindi>
        </label>
        <input id="pw" type="password" className={big} value={password} onChange={(e) => setPassword(e.target.value)} autoFocus required />
      </div>
      {error && <p className="text-xl text-destructive">{error}</p>}
      <button className={btnPrimary} disabled={busy}>
        {busy ? <Loader2 className="animate-spin" /> : "Open"}
      </button>
    </form>
  );
};

// ---------------- Add / edit form ----------------
const ArtworkForm = ({ art, onClose }: { art: Artwork | null; onClose: () => void }) => {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(art?.image_url ?? "");
  const [title, setTitle] = useState(art?.title ?? "");
  const [price, setPrice] = useState(art?.price != null ? String(art.price) : "");
  const [medium, setMedium] = useState(art?.medium ?? MEDIUMS[0]);
  const [size, setSize] = useState(art?.size ?? "");
  const [sold, setSold] = useState(art?.status === "sold");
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
        status: (sold ? "sold" : "available") as Artwork["status"],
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
    if (!art || !window.confirm("Delete this painting from the website?")) return;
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
      <button onClick={onClose} className="flex items-center gap-2 text-xl text-muted-foreground">
        <ArrowLeft /> Back
      </button>

      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
      <button
        onClick={() => fileRef.current?.click()}
        className="w-full rounded-2xl border-4 border-dashed border-border bg-secondary/50 overflow-hidden flex flex-col items-center justify-center min-h-[260px] text-xl text-muted-foreground"
      >
        {preview ? (
          <img src={preview} alt="" className="w-full max-h-[420px] object-contain" />
        ) : (
          <>
            <Camera size={56} className="mb-3" />
            Tap to choose photo
            <Hindi>फोटो चुनें</Hindi>
          </>
        )}
      </button>
      {preview && (
        <button onClick={() => fileRef.current?.click()} className="w-full text-xl underline text-primary">
          Change photo
        </button>
      )}

      <div>
        <label className={label}>
          Price in ₹ <Hindi>कीमत (खाली छोड़ें = "Price on request")</Hindi>
        </label>
        <input inputMode="numeric" className={big} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 25000" />
      </div>

      <div>
        <label className={label}>
          Sold? <Hindi>बिक गई?</Hindi>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setSold(false)}
            className={`rounded-xl py-4 text-xl font-semibold border-2 ${!sold ? "bg-gallery-available text-white border-transparent" : "border-border"}`}
          >
            Available
          </button>
          <button
            onClick={() => setSold(true)}
            className={`rounded-xl py-4 text-xl font-semibold border-2 ${sold ? "bg-gallery-sold text-white border-transparent" : "border-border"}`}
          >
            Sold
          </button>
        </div>
      </div>

      <div>
        <label className={label}>
          Name of painting <Hindi>पेंटिंग का नाम</Hindi>
        </label>
        <input className={big} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Untitled" />
      </div>

      <div>
        <label className={label}>
          Medium <Hindi>माध्यम</Hindi>
        </label>
        <select className={big} value={medium} onChange={(e) => setMedium(e.target.value)}>
          {[...new Set([...MEDIUMS, medium])].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={label}>
          Size (optional) <Hindi>साइज़</Hindi>
        </label>
        <input className={big} value={size} onChange={(e) => setSize(e.target.value)} placeholder='e.g. 24" × 36"' />
      </div>

      {error && <p className="text-xl text-destructive">{error}</p>}

      <button onClick={save} className={btnPrimary} disabled={busy}>
        {busy ? <Loader2 className="animate-spin" /> : <>Save <span className="text-lg opacity-80">सेव करें</span></>}
      </button>

      {art && (
        <button onClick={remove} disabled={busy} className="w-full flex items-center justify-center gap-2 py-4 text-xl text-destructive">
          <Trash2 /> Delete painting
        </button>
      )}
    </div>
  );
};

// ---------------- Main ----------------
const Studio = () => {
  const [loggedIn, setLoggedIn] = useState(hasSession());
  const [editing, setEditing] = useState<Artwork | "new" | null>(null);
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
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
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
        The studio is not connected yet. See <code>SETUP.md</code> in the project.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-4 py-6 font-body">
      {!loggedIn ? (
        <Login onDone={() => setLoggedIn(true)} />
      ) : editing ? (
        <ArtworkForm art={editing === "new" ? null : editing} onClose={() => setEditing(null)} />
      ) : (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-3xl font-bold">My Paintings</h1>
            <a href="/" className="text-lg text-primary underline">
              View website
            </a>
          </div>

          <button onClick={() => setEditing("new")} className={btnPrimary}>
            <Plus size={32} />
            <span>
              Add New Painting
              <Hindi>नई पेंटिंग जोड़ें</Hindi>
            </span>
          </button>

          <p className="text-lg text-muted-foreground text-center">Tap a painting to change price or mark it sold.</p>

          {isLoading && <Loader2 className="mx-auto animate-spin" size={40} />}

          <div className="grid grid-cols-2 gap-4">
            {artworks.map((a) => (
              <button key={a.id} onClick={() => setEditing(a)} className="text-left rounded-2xl overflow-hidden border-2 border-border bg-card">
                <img src={a.image_url} alt={a.title} className="w-full aspect-square object-cover" loading="lazy" />
                <div className="p-3">
                  <p className="text-lg font-semibold truncate">{a.title}</p>
                  <p className={`text-lg ${a.status === "sold" ? "text-gallery-sold font-semibold" : "text-foreground"}`}>
                    {a.status === "sold" ? "SOLD" : formatPrice(a.price)}
                  </p>
                </div>
              </button>
            ))}
          </div>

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
