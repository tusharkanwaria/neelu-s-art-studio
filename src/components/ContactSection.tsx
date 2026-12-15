import { useState } from "react";
import { Mail, Phone, MapPin, Instagram, MessageCircle } from "lucide-react";
import { site } from "@/config/site";

const inputClass =
  "w-full px-4 py-3 rounded-lg bg-secondary border border-border font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30";

const ContactSection = () => {
  const [formData, setFormData] = useState({ name: "", message: "" });

  // No server needed: the message opens straight in WhatsApp to Neelu.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = `Hello, I am ${formData.name}.\n\n${formData.message}`;
    window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  const details = [
    { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
    { icon: Phone, label: "Phone / WhatsApp", value: site.phoneDisplay, href: `https://wa.me/${site.whatsapp}` },
    { icon: MapPin, label: "Studio", value: site.location },
    ...(site.instagram
      ? [{ icon: Instagram, label: "Instagram", value: `@${site.instagram}`, href: `https://instagram.com/${site.instagram}` }]
      : []),
  ];

  return (
    <section id="contact" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="font-body text-sm uppercase tracking-[0.3em] text-muted-foreground mb-2">Get in Touch</p>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground">Commission & Inquiries</h2>
        </div>

        <div className="grid lg:grid-cols-5 gap-12 max-w-5xl mx-auto">
          <div className="lg:col-span-2 space-y-6">
            {details.map((item) => (
              <div key={item.label} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
                  <item.icon size={18} className="text-primary" />
                </div>
                <div>
                  <p className="font-body text-xs text-muted-foreground uppercase tracking-wider">{item.label}</p>
                  {"href" in item && item.href ? (
                    <a href={item.href} target="_blank" rel="noopener noreferrer" className="font-body text-sm font-medium text-foreground hover:text-primary">
                      {item.value}
                    </a>
                  ) : (
                    <p className="font-body text-sm font-medium text-foreground">{item.value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-5">
            <input
              type="text"
              placeholder="Your Name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={inputClass}
            />
            <textarea
              placeholder="Your message (e.g. a commission idea, or the artwork you liked)…"
              rows={5}
              required
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className={`${inputClass} resize-none`}
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-body font-medium text-sm hover:opacity-90 transition-opacity"
            >
              <MessageCircle size={16} />
              Send on WhatsApp
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
