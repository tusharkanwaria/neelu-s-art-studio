import { useEffect, useRef, useState } from "react";

/**
 * With a mouse, a small round "View" label follows the pointer over any painting.
 * Touch screens never see it.
 */
const CursorLabel = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
    let x = 0;
    let y = 0;
    let raf = 0;
    const draw = () => {
      raf = 0;
      if (ref.current) ref.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      const t = e.target as Element | null;
      setOn(Boolean(t?.closest?.('a[href*="/art/"] .mat, a[href*="/art/"].deck-card, a[href*="/art/"] img')));
      if (!raf) raf = window.requestAnimationFrame(draw);
    };
    const onLeave = () => setOn(false);
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[80]">
      <span
        className={`flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-[hsl(40_4%_14%/0.88)] font-body text-sm text-[hsl(50_13%_92%)] backdrop-blur-[2px] transition-[opacity,transform] duration-300 ${
          on ? "opacity-100 scale-100" : "opacity-0 scale-50"
        }`}
      >
        View
      </span>
    </div>
  );
};

export default CursorLabel;
