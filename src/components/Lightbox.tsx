import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { X, ZoomIn, ZoomOut } from "lucide-react";

/** Full-screen view of one artwork. Tap the image to zoom; drag/scroll to pan. */
const Lightbox = ({ src, alt, caption, onClose }: { src: string; alt: string; caption?: string; onClose: () => void }) => {
  const [zoom, setZoom] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  // Where the tap landed (fraction of the image, and screen position), so the
  // zoomed view opens on that spot instead of the top-left corner.
  const focus = useRef<{ fx: number; fy: number; sx: number; sy: number } | null>(null);

  const toggle = (e?: React.MouseEvent) => {
    const img = imgRef.current;
    if (!zoom && img) {
      const r = img.getBoundingClientRect();
      const sx = e ? e.clientX : r.left + r.width / 2;
      const sy = e ? e.clientY : r.top + r.height / 2;
      focus.current = { fx: (sx - r.left) / r.width, fy: (sy - r.top) / r.height, sx, sy };
    }
    setZoom(!zoom);
  };

  useLayoutEffect(() => {
    const sc = scrollRef.current;
    const img = imgRef.current;
    const f = focus.current;
    if (!zoom || !sc || !img || !f) return;
    const r = img.getBoundingClientRect();
    const c = sc.getBoundingClientRect();
    sc.scrollLeft += r.left - c.left + f.fx * r.width - (f.sx - c.left);
    sc.scrollTop += r.top - c.top + f.fy * r.height - (f.sy - c.top);
    focus.current = null;
  }, [zoom]);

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
      <div ref={scrollRef} className="absolute inset-0 overflow-auto overscroll-contain [touch-action:pinch-zoom_pan-x_pan-y]">
        {/* Zoomed: a plain block so every edge of the big image can be scrolled to. */}
        <div className={zoom ? "w-max" : "min-h-full flex items-center justify-center p-4 md:p-12"}>
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            onClick={toggle}
            className={zoom ? "block max-w-none w-[180vw] md:w-[160vw] cursor-zoom-out" : "max-h-[82vh] max-w-full object-contain cursor-zoom-in"}
          />
        </div>
      </div>
      {caption && !zoom && (
        <p className="absolute bottom-4 left-5 right-5 font-display italic text-white/80 pointer-events-none">{caption}</p>
      )}
      <div className="absolute top-3 right-3 flex gap-2">
        <button
          onClick={() => toggle()}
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
