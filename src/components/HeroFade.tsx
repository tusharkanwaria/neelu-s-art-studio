import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useArtworks } from "@/hooks/use-artworks";
import { formatSize, imgSrcSet } from "@/lib/artworks";
import { useReducedMotion, useScrollFrame } from "@/lib/motion";

const HOLD_MS = 4200; // each painting stays this long
const FADE_MS = 1400; // crossfade

const Name = ({ text, offset }: { text: string; offset: number }) => (
  <span className="name-line" aria-hidden="true">
    {[...text].map((ch, i) => (
      <span key={i} className="name-letter" style={{ "--i": i + offset } as CSSProperties}>
        {ch}
      </span>
    ))}
  </span>
);

/*
 * The front of the site: every one of her paintings in turn, fading into the
 * next, on a dark wall lit by the colours of the painting on show. Her name and
 * the theme of her work sit over it. Scrolling lets the wall drift away slowly.
 */
const HeroFade = () => {
  const { data: works = [] } = useArtworks();
  const reduced = useReducedMotion();
  const n = works.length;
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [stopped, setStopped] = useState(false);
  const [hidden, setHidden] = useState(false);
  const playing = n > 1 && !reduced && !stopped && !hidden;

  const go = useCallback(
    (to: number) => {
      if (n < 2) return;
      setPrev(i);
      setI(((to % n) + n) % n);
    },
    [i, n],
  );

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => go(i + 1), HOLD_MS);
    return () => window.clearTimeout(t);
  }, [playing, i, go]);

  useEffect(() => {
    if (prev === null) return;
    const t = window.setTimeout(() => setPrev(null), FADE_MS + 100);
    return () => window.clearTimeout(t);
  }, [prev, i]);

  useEffect(() => {
    const on = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  // Parallax: the painting drifts up slower than the page, the words a little faster.
  const artRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const frame = useCallback(() => {
    const y = window.scrollY;
    if (y > window.innerHeight * 1.2) return;
    if (artRef.current) artRef.current.style.transform = `translate3d(0, ${(y * 0.35).toFixed(1)}px, 0)`;
    if (textRef.current) {
      textRef.current.style.transform = `translate3d(0, ${(y * 0.12).toFixed(1)}px, 0)`;
      textRef.current.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.7)));
    }
  }, []);
  useScrollFrame(frame, !reduced);

  // Only the paintings on screen, fading out, or coming next are in the page.
  const mounted = useMemo(() => {
    if (!n) return [];
    const set = new Set([i, (i + 1) % n]);
    if (prev !== null) set.add(prev);
    return [...set];
  }, [i, prev, n]);

  const cur = works[i];

  return (
    <section
      id="top"
      data-nav="dark"
      aria-roledescription="slideshow"
      aria-label="Her paintings"
      className="relative h-[100svh] min-h-[560px] overflow-hidden bg-[var(--ink-night)] text-[hsl(50_13%_94%)]"
    >
      <div ref={artRef} className="hero-wall-in absolute inset-0 will-change-transform">
        {mounted.map((k) => {
          const a = works[k];
          const on = k === i;
          const live = on || k === prev;
          return (
            <div
              key={a.id}
              className={`hero-slide absolute inset-0 transition-opacity ease-in-out ${live ? "is-on" : ""}`}
              style={{ opacity: on ? 1 : 0, transitionDuration: `${FADE_MS}ms`, zIndex: on ? 2 : 1 }}
              aria-hidden={!on}
            >
              {/* the wall, lit by the painting's own colours */}
              <img
                src={a.image_sm_url ?? a.image_url}
                alt=""
                className="absolute inset-0 h-full w-full object-cover scale-125 blur-[48px] brightness-[0.38] saturate-150"
                decoding="async"
              />
              <div className="absolute inset-x-[6vw] top-[11svh] bottom-[48svh] md:inset-x-auto md:left-[42vw] md:right-[5vw] md:top-[13svh] md:bottom-[13svh] flex items-center justify-center">
                <Link
                  to={`/art/${a.id}`}
                  tabIndex={on ? 0 : -1}
                  className="hero-art block max-h-full max-w-full bg-white p-[6px] md:p-2 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.85)]"
                  aria-label={on ? `${a.title}, open` : undefined}
                >
                  <img
                    src={a.image_url}
                    srcSet={imgSrcSet(a)}
                    sizes="(min-width: 768px) 50vw, 88vw"
                    alt={on ? a.title : ""}
                    className="block w-auto h-auto max-h-[calc(41svh-12px)] max-w-[calc(88vw-12px)] md:max-h-[calc(74svh-16px)] md:max-w-[calc(53vw-16px)]"
                    decoding="async"
                  />
                </Link>
              </div>
            </div>
          );
        })}
        <div aria-hidden="true" className="absolute inset-0 z-[3] pointer-events-none bg-[linear-gradient(to_top,rgb(0_0_0/0.75),transparent_45%)] md:bg-[linear-gradient(to_right,rgb(0_0_0/0.6),transparent_50%)]" />
        {/* The painting on show: title, count and controls travel with it */}
        {cur && (
          <div className="absolute z-[4] right-[6vw] md:right-[5vw] top-[calc(52svh+8px)] md:top-auto md:bottom-[5svh] left-[6vw] md:left-auto flex items-center justify-between md:justify-end gap-4 font-body text-sm">
            <p key={cur.id} className="animate-in fade-in duration-700 min-w-0 truncate text-white/80" aria-live={playing ? "off" : "polite"}>
              <span className="font-display italic text-base text-white">{cur.title}</span>
              {cur.year ? `, ${cur.year}` : ""}
              <span className="hidden md:inline text-white/55">
                {[cur.medium, formatSize(cur)]
                  .filter(Boolean)
                  .map((t) => `, ${t}`)
                  .join("")}
              </span>
            </p>
            {n > 1 && (
              <div className="flex items-center shrink-0 -mr-2 text-white/70">
                <span className="tabular-nums mr-1">
                  {i + 1} / {n}
                </span>
                {!reduced && (
                  <button onClick={() => setStopped((v) => !v)} className="p-2 hover:text-white" aria-label={stopped ? "Play the slideshow" : "Pause the slideshow"}>
                    {stopped ? <Play size={15} strokeWidth={1.5} /> : <Pause size={15} strokeWidth={1.5} />}
                  </button>
                )}
                <button onClick={() => go(i - 1)} className="p-2 hover:text-white" aria-label="Previous painting">
                  <ChevronLeft size={18} strokeWidth={1.5} />
                </button>
                <button onClick={() => go(i + 1)} className="p-2 hover:text-white" aria-label="Next painting">
                  <ChevronRight size={18} strokeWidth={1.5} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div
        ref={textRef}
        className="absolute z-[4] inset-x-[6vw] bottom-[6svh] md:inset-x-auto md:left-[5vw] md:bottom-[13svh] md:max-w-[36vw] pointer-events-none"
      >
        <h1 className="font-hero text-[clamp(3.25rem,9vw,8rem)] leading-[0.88] tracking-[-0.01em]">
          <span className="sr-only">Neelu Kanwaria</span>
          <Name text="Neelu" offset={0} />
          <Name text="Kanwaria" offset={5} />
        </h1>
        <p className="fade-up mt-5 md:mt-7 max-w-[30rem] font-body text-base md:text-lg leading-relaxed text-white/80" style={{ "--d": "800ms" } as CSSProperties}>
          The struggles of common people, rooted in culture, faith and spirituality.
        </p>
        <div className="fade-up mt-6 md:mt-8 flex flex-wrap gap-3 pointer-events-auto" style={{ "--d": "1000ms" } as CSSProperties}>
          <a href="#works" className="inline-flex items-center justify-center px-6 py-3 bg-[hsl(50_13%_92%)] text-[#1e1d1b] font-body text-[0.95rem] font-medium hover:bg-white transition-colors">
            See all works
          </a>
          <a href="#contact" className="inline-flex items-center justify-center px-6 py-3 border border-white/60 font-body text-[0.95rem] font-medium hover:bg-white hover:text-[#1e1d1b] transition-colors">
            Commission a piece
          </a>
        </div>
      </div>

    </section>
  );
};

export default HeroFade;
