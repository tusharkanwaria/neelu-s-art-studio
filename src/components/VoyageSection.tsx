import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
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
  const { data: artworks = [] } = useArtworks();
  const reduced = useReducedMotion();
  const wide = useMediaQuery("(min-width: 768px)");
  const pinned = wide && !reduced;

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const items = useRef<(HTMLElement | null)[]>([]);
  const [travel, setTravel] = useState(0);
  const [active, setActive] = useState(0);
  const open = useOpenArtwork();

  // How far the wall has to slide = its width minus the screen width.
  useLayoutEffect(() => {
    if (!pinned) return;
    const measure = () => {
      const t = trackRef.current;
      if (t) setTravel(Math.max(0, t.offsetWidth - window.innerWidth));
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

  const frame = useCallback(() => {
    const s = sectionRef.current;
    const t = trackRef.current;
    if (!s || !t) return;
    const vw = window.innerWidth;
    const total = s.offsetHeight - window.innerHeight;
    const p = total > 0 ? clamp01(-s.getBoundingClientRect().top / total) : 0;
    t.style.transform = `translate3d(${(-p * travel).toFixed(1)}px,0,0)`;
    if (fillRef.current) fillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;

    let best = 0;
    let bestDist = Infinity;
    items.current.forEach((el, i) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dist = (r.left + r.width / 2 - vw / 2) / vw;
      const a = Math.min(Math.abs(dist), 1);
      el.style.transform = `scale(${(1 - a * 0.1).toFixed(3)})`;
      el.style.filter = `brightness(${(1 - a * 0.45).toFixed(3)})`;
      if (Math.abs(dist) < bestDist) {
        bestDist = Math.abs(dist);
        best = i;
      }
    });
    setActive(best);
  }, [travel]);

  useScrollFrame(frame, pinned);

  // Leaving pinned mode (phone, reduced motion): clear inline styles.
  useEffect(() => {
    if (pinned) return;
    if (trackRef.current) trackRef.current.style.transform = "";
    items.current.forEach((el) => {
      if (el) {
        el.style.transform = "";
        el.style.filter = "";
      }
    });
  }, [pinned]);

  if (!artworks.length) return null;
  const n = artworks.length;

  return (
    <section
      id="voyage"
      ref={sectionRef}
      aria-label="The works, one after another"
      className="voyage relative scroll-mt-0"
      style={pinned ? { height: `calc(100svh + ${travel}px)` } : undefined}
    >
      <div className={pinned ? "sticky top-0 h-[100svh] overflow-hidden" : "py-20"}>
        <div
          ref={trackRef}
          className={
            pinned
              ? "flex w-max h-full items-center gap-[9vw] pl-[6vw] pr-[10vw] pt-14 pb-10 will-change-transform"
              : "flex items-start gap-6 overflow-x-auto snap-x snap-mandatory scroll-px-5 px-5 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          }
        >
          <div className={pinned ? "shrink-0 w-[34vw] max-w-[520px]" : "shrink-0 w-[78vw] snap-start self-center"}>
            <RevealHeading
              as="h2"
              className="font-hero text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.95]"
              lines={["Faces, one", "by one and", "by the hundred."]}
            />
            <p className="mt-8 max-w-[24rem] font-body text-base md:text-lg leading-relaxed text-white/65">
              Charcoal and acrylic, on paper and on canvas.{" "}
              {pinned ? "Keep scrolling to walk along the wall." : "Swipe to walk along the wall."}
            </p>
          </div>

          {artworks.map((art, i) => (
            <Link
              key={art.id}
              to={`/art/${art.id}`}
              onClick={(e) => open(e, `/art/${art.id}`, e.currentTarget.querySelector<HTMLElement>(".mat"))}
              className={`group shrink-0 block ${pinned ? (i % 2 ? "translate-y-[3vh]" : "-translate-y-[3vh]") : "snap-center"}`}
            >
              <div ref={(el) => (items.current[i] = el)} className="voyage-item" style={{ transformOrigin: "50% 60%" }}>
              <div className="mat !p-3 md:!p-5 w-fit">
                <img
                  src={art.image_url}
                  srcSet={imgSrcSet(art)}
                  sizes="(min-width: 768px) 42vw, 80vw"
                  alt={art.title}
                  loading="lazy"
                  decoding="async"
                  className="block w-auto max-w-[80vw] md:max-w-[52vw]"
                  style={{
                    height: pinned ? (i % 3 === 1 ? "min(42vh, 440px)" : "min(52vh, 560px)") : "52vh",
                    aspectRatio: art.image_w && art.image_h ? `${art.image_w} / ${art.image_h}` : undefined,
                  }}
                />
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

          <div className={pinned ? "shrink-0 w-[30vw] max-w-[420px]" : "shrink-0 w-[70vw] snap-center self-center"}>
            <p className="font-display italic text-3xl md:text-4xl leading-tight">That is the room, for now.</p>
            <p className="mt-4 font-body text-white/65">New works are added as they leave the easel.</p>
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
