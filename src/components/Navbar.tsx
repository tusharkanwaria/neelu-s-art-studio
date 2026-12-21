import { useCallback, useEffect, useRef, useState } from "react";
import { useScrollFrame } from "@/lib/motion";
import { Menu, X } from "lucide-react";
import { homeHref } from "@/lib/paths";

const navLinks = [
  { label: "Works", href: homeHref("#works") },
  { label: "About", href: homeHref("#about") },
  { label: "CV", href: homeHref("#cv") },
  { label: "Buying", href: homeHref("#buying") },
  { label: "Contact", href: homeHref("#contact") },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false); // over a dark scene: light text, no paper bar
  const barRef = useRef<HTMLSpanElement>(null);

  // A hairline along the bottom of the bar shows how far down the page you are.
  const frame = useCallback(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0})`;
    let d = false;
    document.querySelectorAll<HTMLElement>('[data-nav="dark"]').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top <= 40 && r.bottom > 40) d = true;
    });
    setDark(d);
  }, []);
  useScrollFrame(frame);
  // The page grows when the works load (the film appears): check the colours again.
  useEffect(() => {
    const ro = new ResizeObserver(() => frame());
    ro.observe(document.body);
    // Scenes switch between dark and paper as they play; follow them.
    const mo = new MutationObserver(() => frame());
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-nav"] });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [frame]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        open ? "bg-background border-b border-border" : scrolled && !dark ? "bg-background/95 backdrop-blur-sm border-b border-border" : "bg-transparent border-b border-transparent"
      } ${dark && !open ? "nav-dark" : ""}`}
    >
      <nav className="container flex items-center justify-between h-16 md:h-20">
        <a href={homeHref()} className="font-display text-[1.35rem] md:text-2xl tracking-tight text-foreground">
          Neelu Kanwaria
        </a>

        <ul className="hidden md:flex items-center gap-10">
          {navLinks.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="font-body text-[0.95rem] text-foreground/75 hover:text-foreground transition-colors">
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden -mr-2.5 p-2.5 text-foreground"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
        </button>
      </nav>
      <span
        ref={barRef}
        aria-hidden="true"
        className={`absolute left-0 right-0 bottom-[-1px] h-px bg-primary origin-left transition-opacity duration-300 ${scrolled ? "opacity-100" : "opacity-0"}`}
        style={{ transform: "scaleX(0)" }}
      />

      {open && (
        <div className="md:hidden h-[calc(100dvh-4rem)] bg-background">
          <ul className="container pt-8 space-y-2">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className="block py-3 font-display text-4xl text-foreground">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
};

export default Navbar;
