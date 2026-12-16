import { useEffect, useRef, useState } from "react";
import { X, ZoomIn, ZoomOut } from "lucide-react";

/** Full-screen view of one artwork. Tap the image to zoom; drag/scroll to pan. */
const Lightbox = ({ src, alt, caption, onClose }: { src: string; alt: string; caption?: string; onClose: () => void }) => {
  const [zoom, setZoom] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={alt} className="fixed inset-0 z-[60] bg-[#1c1b19] text-white animate-in fade-in duration-300">
      <div className="absolute inset-0 overflow-auto overscroll-contain [touch-action:pinch-zoom_pan-x_pan-y]">
        <div className={`min-h-full flex items-center justify-center ${zoom ? "p-0" : "p-4 md:p-12"}`}>
          <img
            src={src}
            alt={alt}
            onClick={() => setZoom(!zoom)}
            className={zoom ? "max-w-none w-[180%] md:w-[160%] cursor-zoom-out" : "max-h-[82vh] max-w-full object-contain cursor-zoom-in"}
          />
        </div>
      </div>
      {caption && !zoom && (
        <p className="absolute bottom-4 left-5 right-5 font-display italic text-white/80 pointer-events-none">{caption}</p>
      )}
      <div className="absolute top-3 right-3 flex gap-2">
        <button
          onClick={() => setZoom(!zoom)}
          className="w-11 h-11 flex items-center justify-center bg-white/10 hover:bg-white/20"
          aria-label={zoom ? "Zoom out" : "Zoom in"}
        >
          {zoom ? <ZoomOut size={20} strokeWidth={1.5} /> : <ZoomIn size={20} strokeWidth={1.5} />}
        </button>
        <button
          ref={closeRef}
          onClick={onClose}
          className="w-11 h-11 flex items-center justify-center bg-white/10 hover:bg-white/20"
          aria-label="Close"
        >
          <X size={22} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
};

export default Lightbox;
