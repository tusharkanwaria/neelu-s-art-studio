import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { prefersReducedMotion } from "@/lib/motion";

// Opening a painting: its frame grows into the frame on the painting's own page
// (View Transitions API, where the browser supports it; a normal link otherwise).

type VT = { startViewTransition?: (cb: () => Promise<void> | void) => unknown };

let pending: (() => void) | null = null;

/** True while a painting is opening through a page transition (skip entrance animations). */
export const isOpeningArtwork = () => pending !== null;

/** The artwork page calls this once its frame is on screen. */
export const markArtReady = () => {
  pending?.();
  pending = null;
};

export const useOpenArtwork = () => {
  const navigate = useNavigate();
  return useCallback(
    (e: React.MouseEvent, to: string, frame: HTMLElement | null) => {
      const doc = document as Document & VT;
      if (!doc.startViewTransition || !frame || prefersReducedMotion()) return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      document.querySelectorAll<HTMLElement>("[data-vt-frame]").forEach((el) => (el.style.viewTransitionName = ""));
      frame.style.viewTransitionName = "art-frame";
      doc.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            frame.style.viewTransitionName = "";
            pending = resolve;
            navigate(to);
            // Never hold the page if the new frame doesn't report in.
            window.setTimeout(() => pending === resolve && markArtReady(), 700);
          }),
      );
    },
    [navigate],
  );
};
