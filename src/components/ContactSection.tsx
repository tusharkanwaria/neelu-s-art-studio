import { useState } from "react";
import { RevealHeading } from "@/components/Reveal";
import { site, whatsappLink } from "@/config/site";
import { useInstagram } from "@/hooks/use-instagram";

const ContactSection = () => {
  const [form, setForm] = useState({ name: "", message: "" });
  const { data: ig } = useInstagram();
  const instagram = site.instagram || ig?.username || "";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    window.open(whatsappLink(`Hello, I am ${form.name}.\n\n${form.message}`), "_blank", "noopener");
  };

  return (
    <section id="contact" className="py-20 md:py-28 border-t border-border scroll-mt-16">
      <div className="container grid md:grid-cols-12 gap-12 md:gap-10">
        <div className="md:col-span-4">
          <RevealHeading className="font-hero text-5xl md:text-6xl" lines={["Contact"]} />
          <p className="mt-6 font-body text-lg text-foreground/80 max-w-sm">
            For commissions, a portrait of someone you love, or a question about a work.
          </p>

          <dl className="mt-10 space-y-5 font-body">
            <div>
              <dt className="text-sm text-muted-foreground">WhatsApp or phone</dt>
              <dd>
                <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-block py-1.5 text-lg link-quiet">
                  {site.phoneDisplay}
                </a>
              </dd>
            </div>
            {site.phone2 && (
              <div>
                <dt className="text-sm text-muted-foreground">Also on</dt>
                <dd>
                  <a href={`tel:+${site.phone2}`} className="inline-block py-1.5 text-lg link-quiet">
                    {site.phone2Display}
                  </a>
                </dd>
              </div>
            )}
            <div>
              <dt className="text-sm text-muted-foreground">Email</dt>
              <dd>
                <a href={`mailto:${site.email}`} className="inline-block py-1.5 text-lg link-quiet break-all">
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Studio</dt>
              <dd className="text-lg">{site.location}</dd>
            </div>
            {instagram && (
              <div>
                <dt className="text-sm text-muted-foreground">Instagram</dt>
                <dd>
                  <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noopener noreferrer" className="inline-block py-1.5 text-lg link-quiet">
                    @{instagram}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </div>

        <form onSubmit={submit} className="md:col-span-7 md:col-start-6 space-y-8 self-start md:pt-24">
          <div>
            <label htmlFor="c-name" className="font-body text-sm text-muted-foreground">
              Your name
            </label>
            <input
              id="c-name"
              className="field"
              required
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="c-msg" className="font-body text-sm text-muted-foreground">
              Message
            </label>
            <textarea
              id="c-msg"
              className="field resize-none"
              rows={4}
              required
              placeholder="Tell Neelu what you have in mind"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button className="btn-ink">Send on WhatsApp</button>
            <span className="font-body text-sm text-muted-foreground">Opens WhatsApp with your message ready to send.</span>
          </div>
        </form>
      </div>
    </section>
  );
};

export default ContactSection;
