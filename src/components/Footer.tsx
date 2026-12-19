import { RevealHeading } from "@/components/Reveal";
import { homeHref } from "@/lib/paths";
import { site, whatsappLink } from "@/config/site";

// The closing wall: her name set large on the same dark ground as the gallery room.
const Footer = ({ bottomSpace = false }: { bottomSpace?: boolean }) => (
  <footer className={`voyage overflow-hidden pt-20 md:pt-28 ${bottomSpace ? "pb-28 lg:pb-10" : "pb-24 md:pb-10"}`}>
    <div className="container">
      <div className="grid gap-10 md:grid-cols-12 font-body">
        <p className="md:col-span-5 font-display italic text-2xl md:text-3xl leading-snug text-white/90 max-w-[22ch]">
          Every work is one of a kind, and comes straight from her studio in Jaipur.
        </p>
        <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
          <ul className="space-y-2 text-white/70">
            {[
              ["Works", homeHref("#works")],
              ["About", homeHref("#about")],
              ["Exhibitions", homeHref("#cv")],
              ["Buying a work", homeHref("#buying")],
            ].map(([label, href]) => (
              <li key={label}>
                <a href={href} className="hover:text-white transition-colors">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="md:col-span-3 space-y-2 text-white/70">
          <li>
            <a href={whatsappLink("Hello Neelu ji!")} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              WhatsApp {site.phoneDisplay}
            </a>
          </li>
          <li>
            <a href={`mailto:${site.email}`} className="hover:text-white transition-colors break-all">
              {site.email}
            </a>
          </li>
          {site.instagram && (
            <li>
              <a href={`https://instagram.com/${site.instagram}`} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                Instagram @{site.instagram}
              </a>
            </li>
          )}
          <li className="text-white/50">{site.location}</li>
        </ul>
      </div>

      <RevealHeading
        as="p"
        className="mt-20 md:mt-28 font-hero text-[clamp(3.4rem,13.2vw,13rem)] leading-[0.85] tracking-[-0.02em] text-[hsl(50_13%_92%)] whitespace-nowrap"
        lines={["Neelu Kanwaria"]}
      />

      <p className="mt-8 md:mt-10 pt-6 border-t border-white/10 font-body text-sm text-white/45">
        All images © {new Date().getFullYear()} Neelu Kanwaria. Please ask before reproducing any work.
      </p>
    </div>
  </footer>
);

export default Footer;
