import { useLayoutEffect, useState, type RefObject } from "react";

/** Size of a scene's sticky stage (100svh, so it does not jump when a phone's address bar hides). */
export const useStageSize = (ref: RefObject<HTMLElement>, ready = true) => {
  const [size, setSize] = useState(() => ({
    w: typeof window === "undefined" ? 1280 : window.innerWidth,
    h: typeof window === "undefined" ? 800 : window.innerHeight,
  }));
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !ready) return;
    const read = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setSize((s) => (Math.abs(s.w - w) > 1 || Math.abs(s.h - h) > 1 ? { w, h } : s));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, ready]);
  return size;
};
