import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useArtworks } from "@/hooks/use-artworks";
import { WallLabel } from "@/components/ArtCard";
import { RevealHeading } from "@/components/Reveal";
import { imgSrcSet } from "@/lib/artworks";
import { useReducedMotion } from "@/lib/motion";
import { useOpenArtwork } from "@/lib/transition";

const HOLD_MS = 3600; // how long each painting stays on top of the deck
const LEAVE_MS = 1000; // the toss to the back
const MAX_CARDS = 10;

// Where a card sits by its depth in the pile (0 = on top).
const DEPTH: { t: string; o: number }[] = [
  { t: "translate3d(0,0,0) rotate(0deg) scale(1)", o: 1 },
  { t: "translate3d(-8%,3%,0) rotate(-4.5deg) scale(0.95)", o: 1 },
  { t: "translate3d(8%,5.5%,0) rotate(5deg) scale(0.9)", o: 1 },
  { t: "translate3d(0,8%,0) rotate(0deg) scale(0.84)", o: 0 },
];
const place = (d: number) => DEPTH[Math.min(d, DEPTH.length - 1)];

const Name = ({ text, offset }: { text: string; offset: number }) => (
  <span className="name-line" aria-hidden="true">
    {[...text].map((ch, i) => (
      <span key={i} className="name-letter" style={{ "--i": i + offset } as CSSProperties}>
        {ch}
      </span>
    ))}
  </span>
);

// The entrance: her name, one line of intent, and her paintings mounted on cards
// that shuffle one by one, the top card tossed to the back of the pile.
const HeroSection = ({ withName = true }: { withName?: boolean }) => {
  const { data: artworks = [] } = useArtworks();
  const reduced = useReducedMotion();
  const cards = useMemo(
    () => [...artworks.filter((a) => a.status !== "sold"), ...artworks.filter((a) => a.status === "sold")].slice(0, MAX_CARDS),
    [artworks],
  );
  const n = cards.length;
  const [top, setTop] = useState(0);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [dealt, setDealt] = useState(true);
  const [hover, setHover] = useState(false);
  const [focusIn, setFocusIn] = useState(false);
  const open = useOpenArtwork();
  const [hidden, setHidden] = useState(false);
  const [stopped, setStopped] = useState(false); // the visitor pressed pause
  const paused = hover || focusIn || hidden || stopped;

  const next = useCallback(() => {
    if (n < 2) return;
    setDealt(false);
    setLeaving(reduced ? null : cards[top % n].id);
    setTop((t) => (t + 1) % n);
  }, [cards, n, top, reduced]);
  const prev = useCallback(() => {
    if (n < 2) return;
    setDealt(false);
    setLeaving(null);
    setTop((t) => (t - 1 + n) % n);
  }, [n]);

  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => setLeaving(null), LEAVE_MS + 50);
    return () => window.clearTimeout(t);
  }, [leaving]);

  // The dealing animation only plays once, on arrival.
  useEffect(() => {
    if (!n) return;
    const t = window.setTimeout(() => setDealt(false), 1900);
    return () => window.clearTimeout(t);
  }, [n]);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Swipe on phones; a swipe never opens the painting underneath.
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  // With a mouse, the top card leans gently toward the cursor.
  const deckRef = useRef<HTMLDivElement>(null);
  const onPointerMove = (e: React.PointerEvent) => {
    const el = deckRef.current;
    if (!el || e.pointerType !== "mouse" || reduced) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
  };
  const onPointerLeave = () => {
    deckRef.current?.style.setProperty("--ry", "0deg");
    deckRef.current?.style.setProperty("--rx", "0deg");
  };
  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, moved: false };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 40) {
      d.moved = true;
      if (dx < 0) next();
      else prev();
    }
    // A swipe is followed by no click, so forget it once this event is over.
    window.setTimeout(() => {
      if (drag.current === d) drag.current = null;
    }, 0);
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current?.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
    drag.current = null;
  };

  const current = n ? cards[top % n] : null;

  return (
    <section id="home" className="relative overflow-hidden pt-24 md:pt-32 lg:pt-36 pb-16 md:pb-24">
      <div className="container grid md:grid-cols-12 gap-14 md:gap-8 items-center">
        <div className="md:col-span-6 lg:col-span-6 relative z-10">
          {withName ? (
            <h1 className="font-hero text-[clamp(3.75rem,10vw,8.75rem)] leading-[0.88] tracking-[-0.01em]">
              <span className="sr-only">Neelu Kanwaria</span>
              <Name text="Neelu" offset={0} />
              <Name text="Kanwaria" offset={5} />
            </h1>
          ) : (
            <RevealHeading
              className="font-hero text-[clamp(3.25rem,8vw,7rem)] leading-[0.92] tracking-[-0.01em]"
              lines={["Selected", "works"]}
            />
          )}
          <p
            className="fade-up mt-6 md:mt-10 max-w-[26rem] font-body text-lg md:text-xl leading-relaxed text-foreground/80"
            style={{ "--d": "800ms" } as CSSProperties}
          >
            Paintings and drawings of ordinary faces, and the feelings they carry without saying.
          </p>
          <div className="fade-up mt-7 md:mt-10 flex flex-wrap gap-3" style={{ "--d": "1000ms" } as CSSProperties}>
            <a href="#voyage" className="btn-ink">
              See the works
            </a>
            <a href="#contact" className="btn-line">
              Commission a piece
            </a>
          </div>
        </div>

        <div
          className="md:col-span-6 lg:col-span-5 lg:col-start-8"
          // Pause while a mouse is over it or a keyboard user is inside it. Taps on
          // phones never pause it (they have no "leave"), only the pause button does.
          onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
          onFocus={(e) => (e.target as HTMLElement).matches(":focus-visible") && setFocusIn(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setFocusIn(false)}
          role="region"
          aria-roledescription="carousel"
          aria-label="Selected works"
        >
          {!current ? (
            <div className="aspect-[4/5] w-[min(76vw,420px)] mx-auto bg-secondary/60" aria-hidden="true" />
          ) : (
            <div className="w-[min(76vw,420px)] mx-auto md:mr-0 md:ml-auto">
              <div
                ref={deckRef}
                className="deck aspect-[4/5]"
                onPointerMove={onPointerMove}
                onPointerLeave={onPointerLeave}
                onPointerDown={onPointerDown}
                onPointerUp={onPointerUp}
                onPointerCancel={() => (drag.current = null)}
                onClickCapture={onClickCapture}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                  e.preventDefault();
                  if (e.key === "ArrowRight") next();
                  else prev();
                  // Keep focus on the painting now on top, not the one just moved away.
                  requestAnimationFrame(() => deckRef.current?.querySelector<HTMLElement>('[data-depth="0"]')?.focus());
                }}
              >
                {cards.map((art, i) => {
                  const depth = (i - (top % n) + n) % n;
                  const p = place(depth);
                  const isTop = depth === 0;
                  const isLeaving = leaving === art.id;
                  return (
                    <Link
                      key={art.id}
                      to={`/art/${art.id}`}
                      tabIndex={isTop ? 0 : -1}
                      aria-hidden={!isTop}
                      aria-label={isTop ? `${art.title}, open` : undefined}
                      draggable={false}
                      onClick={(e) => open(e, `/art/${art.id}`, e.currentTarget)}
                      data-depth={depth}
                      className={`deck-card ${isLeaving ? "is-leaving" : ""} ${dealt && !reduced ? "is-dealt" : ""} ${
                        isTop ? "" : "pointer-events-none"
                      }`}
                      style={
                        {
                          transform: isTop
                            ? `perspective(1100px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) ${p.t}`
                            : `perspective(1100px) rotateX(0deg) rotateY(0deg) ${p.t}`,
                          opacity: p.o,
                          zIndex: isLeaving ? 60 : 40 - depth,
                          "--deal": `${(Math.min(depth, 3) === 0 ? 3 : 3 - Math.min(depth, 3)) * 140 + 250}ms`,
                        } as CSSProperties
                      }
                    >
                      <img
                        src={art.image_url}
                        srcSet={imgSrcSet(art)}
                        sizes="(min-width: 768px) 380px, 66vw"
                        alt={isTop ? art.title : ""}
                        width={art.image_w ?? undefined}
                        height={art.image_h ?? undefined}
                        loading={depth < 3 || i < 3 ? "eager" : "lazy"}
                        decoding="async"
                        draggable={false}
                      />
                    </Link>
                  );
                })}
              </div>

              <div className="relative mt-8 h-px bg-foreground/15" aria-hidden="true">
                {!reduced && n > 1 && (
                  <span
                    key={top}
                    className="deck-timer absolute inset-0 bg-foreground"
                    style={{ animationDuration: `${HOLD_MS}ms`, animationPlayState: paused ? "paused" : "running" }}
                    onAnimationEnd={next}
                  />
                )}
              </div>

              <div className="mt-3 sm:mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                <div className="min-h-[5.5rem] min-w-0" aria-live={paused || reduced ? "polite" : "off"} aria-atomic="true">
                  <div key={current.id} className="animate-in fade-in slide-in-from-bottom-1 duration-700">
                    <WallLabel art={current} />
                  </div>
                </div>
                {n > 1 && (
                  <div className="flex items-center justify-between sm:justify-end gap-1 shrink-0 -mx-2 sm:mx-0 sm:-mr-2">
                    <span className="font-body text-sm tabular-nums text-muted-foreground px-2 sm:px-0 sm:mr-2 mr-auto">
                      {(top % n) + 1} / {n}
                    </span>
                    {!reduced && (
                      <button
                        onClick={() => setStopped((v) => !v)}
                        className="p-2 text-foreground/70 hover:text-foreground"
                        aria-label={stopped ? "Play the slideshow" : "Pause the slideshow"}
                      >
                        {stopped ? <Play size={16} strokeWidth={1.5} /> : <Pause size={16} strokeWidth={1.5} />}
                      </button>
                    )}
                    <button onClick={prev} className="p-2 text-foreground/70 hover:text-foreground" aria-label="Previous painting">
                      <ChevronLeft size={20} strokeWidth={1.5} />
                    </button>
                    <button onClick={next} className="p-2 text-foreground/70 hover:text-foreground" aria-label="Next painting">
                      <ChevronRight size={20} strokeWidth={1.5} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
