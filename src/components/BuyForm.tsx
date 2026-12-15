import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { CheckCircle2, Loader2, MessageCircle, Smartphone } from "lucide-react";
import { Artwork, formatPrice, placeOrder } from "@/lib/artworks";
import { site, upiLink, whatsappLink } from "@/config/site";

const input =
  "w-full px-4 py-3 rounded-lg bg-secondary border border-border font-body text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30";

interface Done {
  orderId: string;
  amount: number | null;
  title: string;
}

const BuyForm = ({ art }: { art: Artwork }) => {
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", message: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const [qr, setQr] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.website) return; // bot trap: real people never fill this hidden field
    setBusy(true);
    setError("");
    try {
      const row = await placeOrder({ artworkId: art.id, ...form });
      setDone({ orderId: row.order_id, amount: row.amount, title: row.artwork_title });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const ref = done ? done.orderId.slice(0, 8).toUpperCase() : "";
  const canPayUpi = Boolean(done && done.amount && site.upiId);

  useEffect(() => {
    if (!done || !canPayUpi) return;
    QRCode.toDataURL(upiLink(done.amount!, `Artwork ${ref}`), { margin: 1, width: 240 }).then(setQr).catch(() => setQr(""));
  }, [done, canPayUpi, ref]);

  if (done) {
    const waText = `Hello! I have requested to buy "${done.title}" (${formatPrice(done.amount)}). Order ref: ${ref}. My name is ${form.name}.`;
    return (
      <div className="space-y-5 font-body">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="text-gallery-available shrink-0" size={28} />
          <div>
            <p className="font-display text-xl font-semibold">Request received</p>
            <p className="text-sm text-muted-foreground">
              Order ref <b>{ref}</b>. Neelu will confirm availability and delivery with you on WhatsApp/phone.
            </p>
          </div>
        </div>

        {canPayUpi && (
          <div className="rounded-xl border border-border p-4 space-y-3">
            <p className="font-medium">Pay {formatPrice(done.amount)} by UPI</p>
            <a
              href={upiLink(done.amount!, `Artwork ${ref}`)}
              className="flex md:hidden items-center justify-center gap-2 w-full py-3 rounded-full bg-primary text-primary-foreground font-medium"
            >
              <Smartphone size={18} /> Open UPI app
            </a>
            {qr && (
              <div className="hidden md:flex flex-col items-center gap-2">
                <img src={qr} alt="UPI QR code" width={200} height={200} />
                <p className="text-xs text-muted-foreground">Scan with any UPI app</p>
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              UPI ID: <span className="font-mono">{site.upiId}</span>. You can pay now, or wait until Neelu confirms with you.
            </p>
          </div>
        )}

        <a
          href={whatsappLink(waText)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-3 rounded-full border border-border font-medium hover:bg-secondary"
        >
          <MessageCircle size={18} /> Message Neelu on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3 font-body">
      <input className={input} placeholder="Your name" autoComplete="name" required minLength={2} maxLength={80} value={form.name} onChange={set("name")} />
      <input
        className={input}
        placeholder="Phone / WhatsApp number"
        type="tel"
        autoComplete="tel"
        required
        pattern="\+?[0-9 ()\-]{8,20}"
        value={form.phone}
        onChange={set("phone")}
      />
      <input className={input} placeholder="Email (optional)" type="email" autoComplete="email" maxLength={200} value={form.email} onChange={set("email")} />
      <textarea className={`${input} resize-none`} rows={2} placeholder="Delivery city / address" autoComplete="street-address" maxLength={500} value={form.address} onChange={set("address")} />
      <textarea className={`${input} resize-none`} rows={2} placeholder="Message (optional)" maxLength={1000} value={form.message} onChange={set("message")} />
      {/* Hidden from people, visible to spam bots */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} className="hidden" aria-hidden="true" />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <button
        disabled={busy}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-primary text-primary-foreground font-medium disabled:opacity-60"
      >
        {busy ? <Loader2 className="animate-spin" size={18} /> : `Request to buy · ${formatPrice(art.price)}`}
      </button>
      <p className="text-xs text-muted-foreground text-center">No payment needed to send a request. Neelu confirms with you personally.</p>
    </form>
  );
};

export default BuyForm;
