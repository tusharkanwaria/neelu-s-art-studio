import { useEffect, useState } from "react";
import { whatsappLink } from "@/config/site";

// Quiet, always-reachable WhatsApp link (phones only — desktop has the contact section).
const WhatsAppButton = () => {
  // Appears once the visitor scrolls past the opening artwork, so it never covers it.
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
  <a
    href={whatsappLink("Hello Neelu ji, I saw your work on your website.")}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Message Neelu on WhatsApp"
    className={`md:hidden fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 w-12 h-12 rounded-[2px] bg-foreground text-background shadow-md flex items-center justify-center transition-all duration-300 ${
      show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
    }`}
    tabIndex={show ? 0 : -1}
  >
    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.8 14.13c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.14.07.15.12.32.02.51-.1.19-.14.31-.29.48-.14.17-.3.37-.43.5-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.97 1.09.97 2.01 1.27 2.3 1.41.29.15.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38Z" />
    </svg>
  </a>
  );
};

export default WhatsAppButton;
