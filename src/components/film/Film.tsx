import { useEffect, useRef, useState } from "react";
import IntroScene from "./IntroScene";
import FlyScene from "./FlyScene";
import ZoomScene from "./ZoomScene";
import CanvasScene from "./CanvasScene";

/**
 * The scroll film at the top of the home page: four pinned scenes played by
 * scrolling. Not rendered at all for visitors who ask for reduced motion.
 */
const Film = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [inFilm, setInFilm] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInFilm(e.isIntersecting && e.boundingClientRect.bottom > window.innerHeight * 0.6), {
      threshold: [0, 0.01, 0.99, 1],
    });
    io.observe(el);
    const onScroll = () => setInFilm(el.getBoundingClientRect().bottom > window.innerHeight * 0.6);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={ref} id="film">
      <IntroScene />
      <FlyScene />
      <ZoomScene />
      <CanvasScene />
      <a
        href="#home"
        className={`fixed left-4 bottom-5 md:left-8 md:bottom-8 z-40 px-4 py-2.5 rounded-full border border-white/30 bg-black/30 backdrop-blur-sm font-body text-sm text-white/85 hover:bg-white hover:text-[#1e1d1b] transition-all duration-500 ${
          inFilm ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
        tabIndex={inFilm ? 0 : -1}
      >
        Skip to the works
      </a>
    </div>
  );
};

export default Film;
