import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useArtworks } from "@/hooks/use-artworks";
import { WallLabel } from "@/components/ArtCard";

const HOLD_MS = 3500; // how long each painting stays
const FADE_MS = 1000; // cross-fade length
const MAX_SLIDES = 8;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// The entrance wall of an exhibition: her name, one line of intent, and her works
// shown one at a time, each fading into the next.
const HeroSection = () => {
  const { data: artworks = [] } = useArtworks();
  const slides = useMemo(
    () => [...artworks.filter((a) => a.status !== "sold"), ...artworks.filter((a) => a.status === "sold")].slice(0, MAX_SLIDES),
    [artworks],
  );
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length < 2 || paused || prefersReducedMotion()) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), HOLD_MS + FADE_MS);
    return () => window.clearInterval(t);
  }, [slides.length, paused]);

  // Stop when the tab is hidden so it doesn't race ahead in the background.
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const current = slides[index % Math.max(slides.length, 1)];

  return (
    <section id="home" className="pt-24 lg:pt-28 pb-16 md:pb-24">
      <div className="container grid md:grid-cols-12 gap-12 md:gap-10 items-center">
        <div className="md:col-span-5">
          <h1 className="font-hero text-[3.6rem] leading-[0.95] sm:text-7xl lg:text-[6.5rem]">
            Neelu
            <br />
            Kanwaria
          </h1>
          <p className="mt-8 max-w-sm font-body text-lg leading-relaxed text-foreground/80">
            Paintings and drawings of ordinary faces, and the feelings they carry without saying.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#works" className="btn-ink">
              See the works
            </a>
            <a href="#contact" className="btn-line">
              Commission a piece
            </a>
          </div>
        </div>

        <div
          className="md:col-span-6 md:col-start-7"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          aria-roledescription="slideshow"
          aria-label="Selected works"
        >
          {slides.length === 0 ? (
            <div className="aspect-[4/5] bg-secondary/60 max-w-[560px] ml-auto" aria-hidden="true" />
          ) : (
            <>
              {/* Fixed-size wall: every painting fades in at its own shape, centred, never cropped. */}
              <div className="relative h-[clamp(340px,60vh,640px)]">
                {slides.map((art, i) => {
                  const active = i === index;
                  return (
                    <Link
                      key={art.id}
                      to={`/art/${art.id}`}
                      aria-hidden={!active}
                      tabIndex={active ? 0 : -1}
                      className={`absolute inset-0 flex items-center justify-center md:justify-end transition-opacity ease-in-out ${
                        active ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                      }`}
                      style={{ transitionDuration: `${FADE_MS}ms` }}
                    >
                      <span className="mat !p-3 md:!p-5 inline-block max-w-full">
                        <img
                          src={art.image_url}
                          alt={art.title}
                          width={art.image_w ?? undefined}
                          height={art.image_h ?? undefined}
                          // Load the first two straight away, the rest right after.
                          loading={i < 2 ? "eager" : "lazy"}
                          decoding="async"
                          className="block !w-auto max-w-full object-contain max-h-[calc(clamp(340px,60vh,640px)-1.5rem)] md:max-h-[calc(clamp(340px,60vh,640px)-2.5rem)]"
                        />
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="pt-5 flex items-end justify-between gap-6 md:justify-end md:text-right">
                <div key={current.id} className="animate-in fade-in duration-700 min-h-[4.5rem]">
                  <WallLabel art={current} />
                </div>
              </div>

              {slides.length > 1 && (
                <div className="mt-4 flex gap-2 md:justify-end" role="tablist" aria-label="Choose a painting">
                  {slides.map((art, i) => (
                    <button
                      key={art.id}
                      role="tab"
                      aria-selected={i === index}
                      aria-label={`Show ${art.title}`}
                      onClick={() => setIndex(i)}
                      className="p-1.5 -m-1.5"
                    >
                      <span
                        className={`block h-[3px] transition-all duration-500 ${
                          i === index ? "w-8 bg-foreground" : "w-4 bg-foreground/25"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
