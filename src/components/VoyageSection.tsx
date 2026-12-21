import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useArtworks } from "@/hooks/use-artworks";
import { useOpenArtwork } from "@/lib/transition";
import { formatPrice, formatSize, imgSrcSet } from "@/lib/artworks";
import { SoldMark } from "@/components/ArtCard";
import { RevealHeading } from "@/components/Reveal";
import { clamp01, useMediaQuery, useReducedMotion, useScrollFrame } from "@/lib/motion";

/**
 * A dark room you walk along sideways. On larger screens the section pins
 * and vertical scrolling carries the wall of paintings past you; each work
 * comes forward as it reaches the middle. On phones it is a swipeable strip.
 */
const VoyageSection = () => {
  const { data: all = [] } = useArtworks();
  // The room holds a selection; the full catalogue is in the Works grid below.
  const artworks = useMemo(() => all.slice(0, 7), [all]);
  const reduced = useReducedMotion();
  const wide = useMediaQuery("(min-width: 768px)");
  const pinned = wide && !reduced;

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const links = useRef<(HTMLElement | null)[]>([]); // each work, for its position on the wall
  const items = useRef<(HTMLElement | null)[]>([]); // the part that grows as it nears the middle
  const shades = useRef<(HTMLElement | null)[]>([]); // dims works away from the middle
  const centres = useRef<number[]>([]);
  const [travel, setTravel] = useState(0);
  const [active, setActive] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const open = useOpenArtwork();

  // How far the wall slides (its width minus the screen), and where each work's
  // centre sits on it. Measured once per resize, never during scrolling.
  useLayoutEffect(() => {
    if (!pinned) return;
    const measure = () => {
      const t = trackRef.current;
      if (!t) return;
      setTravel(Math.max(0, t.offsetWidth - window.innerWidth));
      centres.current = links.current.map((el) => (el ? el.offsetLeft + el.offsetWidth / 2 : 0));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned, artworks.length]);

  // Only do scroll work while the room is (nearly) on screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!pinned || !el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: "200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [pinned, artworks.length]);

  const progress = useCallback(() => {
    const s = sectionRef.current;
    if (!s) return { p: 0, total: 0 };
    const total = s.offsetHeight - window.innerHeight;
    return { p: total > 0 ? clamp01(-s.getBoundingClientRect().top / total) : 0, total };
  }, []);

  const frame = useCallback(() => {
    const t = trackRef.current;
    if (!t) return;
    const vw = window.innerWidth;
    const { p } = progress();
    const shift = p * travel;
    t.style.transform = `translate3d(${(-shift).toFixed(1)}px,0,0)`;
    if (fillRef.current) fillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;

    let best = 0;
    let bestDist = Infinity;
    centres.current.forEach((c, i) => {
      const dist = (c - shift - vw / 2) / vw;
      const a = Math.min(Math.abs(dist), 1);
      const item = items.current[i];
      const shade = shades.current[i];
      if (item) item.style.transform = `scale(${(1 - a * 0.1).toFixed(3)})`;
      if (shade) shade.style.opacity = (a * 0.5).toFixed(3);
      if (Math.abs(dist) < bestDist) {
        bestDist = Math.abs(dist);
        best = i;
      }
    });
    setActive(best);
  }, [travel, progress]);

  useScrollFrame(frame, pinned && onScreen);

  // Keyboard users tabbing along the wall: scroll the page so the focused work is in the middle.
  const onFocusWork = (i: number) => {
    const s = sectionRef.current;
    if (!pinned || !s || travel <= 0) return;
    const { total } = progress();
    const target = clamp01((centres.current[i] - window.innerWidth / 2) / travel);
    window.scrollTo({ top: s.offsetTop + target * total, behavior: "instant" as ScrollBehavior });
  };

  // Leaving pinned mode (phone, reduced motion): clear inline styles.
  useEffect(() => {
    if (pinned) return;
    if (trackRef.current) trackRef.current.style.transform = "";
    items.current.forEach((el) => el && (el.style.transform = ""));
    shades.current.forEach((el) => el && (el.style.opacity = "0"));
  }, [pinned]);

  /** Height that never lets a wide painting get wider than `maxW` vw (so it is never squashed). */
  const imgHeight = (w: number | null | undefined, h: number | null | undefined, base: string, maxW: number) =>
    w && h ? `min(${base}, ${((maxW * h) / w).toFixed(2)}vw)` : base;

  if (!artworks.length) return null;
  const n = artworks.length;

  return (
    <section
      id="voyage"
      ref={sectionRef}
      aria-label="The works, one after another"
      className="voyage relative scroll-mt-0"
      // The wall slides a little faster than the page scrolls, so the room is short.
      style={pinned ? { height: `calc(100svh + ${Math.round(travel * 0.7)}px)` } : undefined}
    >
      <div
        className={pinned ? "sticky top-0 h-[100svh] overflow-hidden" : "py-20"}
        // clip, not hidden: a hidden box can still be scrolled sideways by focus, which would
        // throw the wall out of line with the page scroll.
        style={pinned ? { overflow: "clip" } : undefined}
      >
        <div
          ref={trackRef}
          className={
            pinned
              ? "flex w-max h-full items-center gap-[9vw] pl-[6vw] pr-[10vw] pt-14 pb-10 will-change-transform"
              : "flex items-start gap-6 overflow-x-auto snap-x snap-mandatory scroll-px-5 px-5 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:container md:flex-wrap md:justify-center md:gap-x-14 md:gap-y-16 md:overflow-visible"
          }
        >
          <div className={pinned ? "shrink-0 w-[34vw] max-w-[520px]" : "shrink-0 w-[78vw] snap-start self-center md:w-full"}>
            <RevealHeading
              as="h2"
              className="font-hero text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.95]"
              lines={["Faces, one", "by one and", "by the hundred."]}
            />
            <p className="mt-8 max-w-[24rem] font-body text-base md:text-lg leading-relaxed text-white/65">
              Charcoal and acrylic, on paper and on canvas.{" "}
              {pinned ? "Keep scrolling to walk along the wall." : wide ? "" : "Swipe to walk along the wall."}
            </p>
          </div>

          {artworks.map((art, i) => (
            <Link
              key={art.id}
              to={`/art/${art.id}`}
              ref={(el) => (links.current[i] = el)}
              onFocus={() => onFocusWork(i)}
              onClick={(e) => open(e, `/art/${art.id}`, e.currentTarget.querySelector<HTMLElement>(".mat"))}
              className={`group shrink-0 block ${pinned ? (i % 2 ? "translate-y-[3vh]" : "-translate-y-[3vh]") : "snap-center"}`}
            >
              <div ref={(el) => (items.current[i] = el)} className="voyage-item" style={{ transformOrigin: "50% 60%" }}>
              <div className="mat relative !p-3 md:!p-5 w-fit">
                <img
                  src={art.image_url}
                  srcSet={imgSrcSet(art)}
                  sizes="(min-width: 768px) 42vw, 80vw"
                  alt={art.title}
                  loading="lazy"
                  decoding="async"
                  className="block w-auto"
                  style={{
                    height: pinned
                      ? imgHeight(art.image_w, art.image_h, i % 3 === 1 ? "min(42vh, 440px)" : "min(52vh, 560px)", 48)
                      : imgHeight(art.image_w, art.image_h, "52vh", 80),
                    aspectRatio: art.image_w && art.image_h ? `${art.image_w} / ${art.image_h}` : undefined,
                  }}
                />
                {pinned && (
                  <span
                    ref={(el) => (shades.current[i] = el)}
                    aria-hidden="true"
                    className="absolute inset-0 bg-[#1e1d1b] pointer-events-none"
                    style={{ opacity: 0 }}
                  />
                )}
              </div>
              <div className="mt-5 font-body">
                <p className="font-display italic text-xl text-white/95">
                  {art.title}
                  {art.year ? <span className="not-italic text-white/50">, {art.year}</span> : null}
                </p>
                <p className="text-sm text-white/55">{[art.medium, formatSize(art)].filter(Boolean).join(", ")}</p>
                <p className="mt-1 text-sm text-white/80">
                  {art.status === "available" ? formatPrice(art.price) : <SoldMark status={art.status} />}
                </p>
              </div>
              </div>
            </Link>
          ))}

          <div className={pinned ? "shrink-0 w-[30vw] max-w-[420px]" : "shrink-0 w-[70vw] snap-center self-center md:w-full md:text-center"}>
            <p className="font-display italic text-3xl md:text-4xl leading-tight">There are {all.length} works in all.</p>
            <p className="mt-4 font-body text-white/65">See every one of them in the gallery below.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#works" className="inline-flex items-center justify-center px-6 py-3 bg-[hsl(50_13%_92%)] text-[#1e1d1b] font-body text-[0.95rem] font-medium hover:bg-white transition-colors">
                See all works
              </a>
              <a href="#contact" className="inline-flex items-center justify-center px-6 py-3 border border-white/60 font-body text-[0.95rem] font-medium hover:bg-white hover:text-[#1e1d1b] transition-colors">
                Ask about a work
              </a>
            </div>
          </div>
        </div>

        {pinned && (
          <div className="absolute inset-x-0 bottom-0 pb-8">
            <div className="container flex items-center gap-6 font-body text-sm text-white/60">
              <span className="tabular-nums w-14">
                {String(Math.min(active, n - 1) + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>
              <span className="relative flex-1 h-px bg-white/15" aria-hidden="true">
                <span ref={fillRef} className="absolute inset-0 bg-white/80 origin-left" style={{ transform: "scaleX(0)" }} />
              </span>
              <span className="truncate max-w-[40%] italic font-display text-white/80">{artworks[Math.min(active, n - 1)]?.title}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default VoyageSection;
