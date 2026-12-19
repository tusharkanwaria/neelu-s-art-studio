import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Loader2 } from "lucide-react";
import { Artwork, formatPrice, formatSize, isCatalogue, isConfigured, placeOrder } from "@/lib/artworks";
import { site, upiLink, whatsappLink } from "@/config/site";

const input = "field";

const Field = ({ id, label, children }: { id: string; label: string; children: React.ReactNode }) => (
  <div>
    <label htmlFor={id} className="font-body text-sm text-muted-foreground">
      {label}
    </label>
    {children}
  </div>
);

interface Done {
  orderId: string;
  amount: number | null;
  title: string;
}

/** For works not yet in the database: a direct line to Neelu instead of a form. */
const Enquire = ({ art }: { art: Artwork }) => {
  const size = formatSize(art);
  const text = `Hello Neelu ji! I saw "${art.title}" (${art.medium}${size ? `, ${size}` : ""}) on kanwaria.in and would like to know more about buying it.`;
  return (
    <div className="space-y-4 font-body">
      <p className="text-foreground/85 leading-relaxed">
        Neelu answers every enquiry herself, usually {site.replyTime}. Tell her which work you like and she will share the price, framing and delivery.
      </p>
      <a href={whatsappLink(text)} target="_blank" rel="noopener noreferrer" className="btn-ink w-full">
        Ask on WhatsApp
      </a>
      <div className="grid grid-cols-2 gap-3">
        <a href={`tel:+${site.whatsapp}`} className="btn-line w-full">
          Call
        </a>
        <a
          href={`mailto:${site.email}?subject=${encodeURIComponent(`Enquiry: ${art.title}`)}&body=${encodeURIComponent(text)}`}
          className="btn-line w-full"
        >
          Email
        </a>
      </div>
    </div>
  );
};

const BuyForm = (props: { art: Artwork; onSent?: () => void }) =>
  !isConfigured || isCatalogue(props.art.id) ? <Enquire art={props.art} /> : <OrderForm {...props} />;

const OrderForm = ({ art, onSent }: { art: Artwork; onSent?: () => void }) => {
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
      onSent?.();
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
      <div className="space-y-6 font-body" role="status">
        <div>
          <p className="font-display text-2xl">Your request has been sent.</p>
          <p className="mt-2 text-[0.95rem] text-foreground/80">
            Reference <span className="font-medium text-foreground">{ref}</span>. Neelu will contact you {site.replyTime} to confirm the
            work and delivery.
          </p>
        </div>

        {canPayUpi && (
          <div className="border-t border-border pt-6 space-y-4">
            <p className="font-display text-xl">Pay {formatPrice(done.amount)} by UPI</p>
            <p className="text-sm text-muted-foreground">You can pay now to hold the work, or wait until Neelu confirms with you.</p>
            <a href={upiLink(done.amount!, `Artwork ${ref}`)} className="btn-ink w-full md:hidden">
              Pay with a UPI app
            </a>
            {qr && (
              <div className="hidden md:flex items-center gap-5">
                <img src={qr} alt="UPI payment QR code" width={150} height={150} className="bg-white p-2" />
                <p className="text-sm text-muted-foreground">
                  Scan with any UPI app.
                  <br />
                  UPI ID: <span className="text-foreground">{site.upiId}</span>
                </p>
              </div>
            )}
          </div>
        )}

        <a href={whatsappLink(waText)} target="_blank" rel="noopener noreferrer" className="btn-line w-full">
          Message Neelu on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 font-body">
      <Field id="b-name" label="Your name">
        <input id="b-name" className={input} autoComplete="name" required minLength={2} maxLength={80} value={form.name} onChange={set("name")} />
      </Field>
      <Field id="b-phone" label="Phone or WhatsApp number">
        <input
          id="b-phone"
          className={input}
          type="tel"
          autoComplete="tel"
          required
          pattern="\+?[0-9 \(\)\-]{8,20}"
          title="For example +91 98765 43210"
          placeholder="+91 98765 43210"
          value={form.phone}
          onChange={set("phone")}
        />
      </Field>
      <Field id="b-email" label="Email (optional)">
        <input id="b-email" className={input} type="email" autoComplete="email" maxLength={200} value={form.email} onChange={set("email")} />
      </Field>
      <Field id="b-address" label="Delivery city or address (optional)">
        <textarea id="b-address" className={`${input} resize-none`} rows={2} autoComplete="street-address" maxLength={500} value={form.address} onChange={set("address")} />
      </Field>
      <Field id="b-msg" label="Message (optional)">
        <textarea id="b-msg" className={`${input} resize-none`} rows={2} maxLength={1000} value={form.message} onChange={set("message")} />
      </Field>
      {/* Hidden from people, visible to spam bots */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} className="hidden" aria-hidden="true" />
      {error && <p className="text-[0.95rem] text-destructive" role="alert">{error}</p>}
      <button
        disabled={busy}
        className="btn-ink w-full !mt-8"
      >
        {busy ? <Loader2 className="animate-spin" size={18} /> : "Send request"}
      </button>
    </form>
  );
};

export default BuyForm;
