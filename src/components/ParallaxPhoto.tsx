import { useCallback, useRef } from "react";
import { useReducedMotion, useScrollFrame } from "@/lib/motion";

/** A photo inside a fixed frame that drifts a little slower than the page. */
const ParallaxPhoto = ({
  src,
  alt,
  className = "aspect-[4/5]",
  position = "object-top",
  drift = 40,
}: {
  src: string;
  alt: string;
  className?: string;
  position?: string;
  drift?: number;
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const reduced = useReducedMotion();

  const frame = useCallback(() => {
    const f = frameRef.current;
    const img = imgRef.current;
    if (!f || !img) return;
    const r = f.getBoundingClientRect();
    if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
    const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight; // about -1..1
    img.style.transform = `translate3d(0, ${(p * -drift).toFixed(1)}px, 0) scale(1.14)`;
  }, [drift]);
  useScrollFrame(frame, !reduced);

  return (
    <div ref={frameRef} className={`overflow-hidden bg-secondary ${className}`}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`h-full w-full object-cover ${position} will-change-transform`}
        style={{ transform: "scale(1.14)" }}
      />
    </div>
  );
};

export default ParallaxPhoto;
