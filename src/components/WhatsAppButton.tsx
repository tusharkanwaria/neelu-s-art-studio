import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/config/site";

const WhatsAppButton = () => (
  <a
    href={whatsappLink("Hello Neelu ji, I saw your artwork on your website.")}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat on WhatsApp"
    className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#25D366] text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
  >
    <MessageCircle size={28} />
  </a>
);

export default WhatsAppButton;
