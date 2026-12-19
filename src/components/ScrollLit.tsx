import { useCallback, useRef } from "react";
import { clamp01, useReducedMotion, useScrollFrame } from "@/lib/motion";

/** A sentence whose words darken one by one as it is scrolled through, like ink taking. */
const ScrollLit = ({ text, className = "" }: { text: string; className?: string }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  const reduced = useReducedMotion();
  const list = text.split(" ");

  const frame = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const vh = window.innerHeight;
    const r = el.getBoundingClientRect();
    const p = clamp01((vh * 0.9 - r.top) / (r.height + vh * 0.5));
    const lit = p * list.length;
    words.current.forEach((w, i) => {
      if (w) w.style.color = i < lit ? "hsl(var(--foreground))" : "hsl(var(--foreground) / 0.18)";
    });
  }, [list.length]);

  useScrollFrame(frame, !reduced);

  return (
    <p ref={ref} className={className}>
      {list.map((w, i) => (
        <span key={i} ref={(el) => (words.current[i] = el)} className="lit-word">
          {w}
          {i < list.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
};

export default ScrollLit;
