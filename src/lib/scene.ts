import { useEffect, useRef, type RefObject } from "react";

/*
 * A tiny scroll-film engine.
 *
 * A scene is a tall section with a sticky, full-screen stage inside it. Its
 * progress runs 0 → 1 while the section scrolls past. The value handed to the
 * scene is eased toward the real scroll position each frame, so fast flicks on
 * a phone still play out as smooth camera moves instead of jumps.
 *
 * The loop only runs while the scene is near the screen and stops as soon as
 * the motion settles, so an idle page costs nothing.
 */

export type SceneFrame = (p: number, info: { raw: number; velocity: number; vw: number; vh: number }) => void;

export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
/** 0 → 1 as p moves from a to b. */
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = {
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  inCubic: (t: number) => t * t * t,
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  inExpo: (t: number) => (t === 0 ? 0 : Math.pow(2, 10 * t - 10)),
  outExpo: (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  outBack: (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2),
};

export const useScene = (
  ref: RefObject<HTMLElement>,
  render: SceneFrame,
  {
    smoothing = 0.12,
    pointer = false,
    ready = true,
  }: { smoothing?: number; pointer?: boolean; /** false while the section is not rendered yet */ ready?: boolean } = {},
) => {
  const renderRef = useRef(render);
  renderRef.current = render;

  useEffect(() => {
    const el = ref.current;
    if (!el || !ready) return;
    let raf = 0;
    let shown = 0;
    let target = 0;
    let visible = false;
    let first = true;

    const measure = () => {
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      target = total > 0 ? clamp(-r.top / total) : 0;
    };
    const tick = () => {
      raf = 0;
      measure();
      const diff = target - shown;
      shown = first || Math.abs(diff) < 0.0004 ? target : shown + diff * smoothing;
      first = false;
      renderRef.current(shown, { raw: target, velocity: diff, vw: window.innerWidth, vh: window.innerHeight });
      if (visible && shown !== target) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (visible && !raf) raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) kick();
      },
      { rootMargin: "100px 0px" },
    );
    io.observe(el);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    if (pointer) window.addEventListener("pointermove", kick, { passive: true });
    // First paint, even before the observer reports.
    visible = true;
    kick();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      window.removeEventListener("pointermove", kick);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref, smoothing, pointer, ready]);
};

/** The mouse position as -1..1 on each axis (0 on touch screens), smoothed. */
export const usePointerTilt = () => {
  const tilt = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
    const on = (e: PointerEvent) => {
      tilt.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, []);
  return tilt;
};
