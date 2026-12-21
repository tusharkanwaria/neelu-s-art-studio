import { useCallback, useMemo, useRef } from "react";
import { clamp, ease, seg, usePointerTilt, useScene } from "@/lib/scene";
import { useStageSize } from "./useStageSize";
import { ratio, useFilmWorks } from "./works";

/*
 * Scene 2. A flight through a dark room where her paintings hang in mid-air at
 * different depths, with words floating between them. Scrolling moves the camera
 * forward; works come out of the dark, grow, and rush past the edges of the
 * screen. Warp lines appear when you scroll fast. Ends in a fade to the page.
 */

// The theme of her work, one word at a time.
const WORDS = ["Struggle", "Culture", "Faith", "Humanity"];

type Item = { kind: "art"; index: number } | { kind: "word"; text: string };

const FlyScene = () => {
  const { works } = useFilmWorks();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const streakRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const tilt = usePointerTilt();
  const { w: vw, h: vh } = useStageSize(stageRef, works.length > 0);
  const tall = vh > vw;

  // Paintings with a word after every second one.
  const items = useMemo<Item[]>(() => {
    const list: Item[] = [];
    let w = 0;
    works.slice(0, 6).forEach((_, i) => {
      list.push({ kind: "art", index: i });
      if (i % 2 === 1 && w < WORDS.length) list.push({ kind: "word", text: WORDS[w++] });
    });
    while (w < WORDS.length) list.push({ kind: "word", text: WORDS[w++] });
    return list;
  }, [works]);

  const gap = tall ? 700 : 900; // depth between items, px
  const depth = (items.length + 1) * gap;

  // Fixed places in the room: alternate left / right, high / low.
  const places = useMemo(
    () =>
      items.map((it, i) => {
        if (it.kind === "word") return { x: 0, y: 0, ry: 0 };
        const side = i % 2 === 0 ? -1 : 1;
        const x = side * vw * (tall ? 0.22 : 0.27 + (i % 3) * 0.035);
        const y = ((i % 4) - 1.5) * vh * (tall ? 0.1 : 0.08);
        return { x, y, ry: side * -14 };
      }),
    [items, vw, vh, tall],
  );

  const render = useCallback(
    (p: number, { velocity }: { velocity: number }) => {
      const cam = ease.inOutCubic(seg(p, 0, 0.92)) * depth;
      const t = tilt.current;
      if (worldRef.current) {
        worldRef.current.style.transform = `translateZ(${cam.toFixed(1)}px) rotateY(${(t.x * 5).toFixed(2)}deg) rotateX(${(-t.y * 3.5).toFixed(2)}deg)`;
      }
      itemRefs.current.forEach((el, i) => {
        if (!el) return;
        const z = -(i + 1) * gap + cam; // distance in front of the camera (negative = ahead)
        const word = items[i]?.kind === "word";
        // Words come out of the dark late and dissolve before reaching you, so only one is read at a time.
        const appear = word ? seg(z, -2.1 * gap, -1.1 * gap) : seg(z, -3.6 * gap, -1.6 * gap);
        const leave = word ? seg(z, -0.75 * gap, -0.1 * gap) : seg(z, 200, 620);
        const o = clamp(appear * (1 - leave));
        el.style.opacity = o.toFixed(3);
        el.style.visibility = o < 0.01 ? "hidden" : "visible";
      });
      if (streakRef.current) streakRef.current.style.opacity = clamp(Math.abs(velocity) * 28).toFixed(3);
      // Comes straight out of the dark gallery room; fades up into the paper-coloured page.
      const flash = ease.inCubic(seg(p, 0.9, 1));
      if (flashRef.current) flashRef.current.style.opacity = flash.toFixed(3);
      // Tell the navbar whether it sits over dark or (faded to) paper.
      const nav = flash > 0.5 ? "light" : "dark";
      if (sectionRef.current && sectionRef.current.dataset.nav !== nav) sectionRef.current.dataset.nav = nav;
      if (endRef.current) endRef.current.style.opacity = "0";
    },
    [depth, gap, items, tilt],
  );

  useScene(sectionRef, render, { pointer: true, ready: works.length > 0 });

  if (!works.length) return null;
  const artH = Math.min(vh * (tall ? 0.36 : 0.56), 620);

  return (
    <section
      ref={sectionRef}
      data-nav="dark"
      aria-label="A walk through her paintings"
      className="relative bg-[var(--ink-night)]"
      style={{ height: `${Math.round(items.length * 24 + 60)}svh` }}
    >
      <div
        ref={stageRef}
        className="film-grain sticky top-0 h-[100svh] w-full overflow-hidden"
        style={{ overflow: "clip", perspective: tall ? "700px" : "1000px" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(40_6%_18%),var(--ink-night)_70%)]" aria-hidden="true" />
        <div ref={worldRef} className="film-3d absolute left-1/2 top-1/2 will-change-transform">
          {items.map((it, i) => {
            const pl = places[i];
            const style = {
              transform: `translate(-50%, -50%) translate3d(${pl.x.toFixed(1)}px, ${pl.y.toFixed(1)}px, ${-(i + 1) * gap}px) rotateY(${pl.ry}deg)`,
              opacity: 0,
            };
            if (it.kind === "word") {
              return (
                <p
                  key={`w${i}`}
                  ref={(el) => (itemRefs.current[i] = el)}
                  className="absolute left-0 top-0 whitespace-nowrap font-hero italic text-[clamp(3.5rem,11vw,10rem)] leading-none text-[hsl(50_13%_92%)]"
                  style={style}
                >
                  {it.text}
                </p>
              );
            }
            const a = works[it.index];
            const r = ratio(a);
            const h = r > 1.2 ? artH * 0.8 : artH;
            return (
              <div
                key={a.id}
                ref={(el) => (itemRefs.current[i] = el)}
                aria-hidden="true"
                className="absolute left-0 top-0 bg-white p-[2.5%] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)]"
                style={{ ...style, height: h, width: h * r }}
              >
                <img src={a.image_sm_url ?? a.image_url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </div>
            );
          })}
        </div>
        <div ref={streakRef} aria-hidden="true" className="film-streaks absolute inset-[-20%] pointer-events-none" style={{ opacity: 0 }} />
        <div ref={endRef} aria-hidden="true" className="absolute inset-0 bg-[var(--ink-night)] pointer-events-none" style={{ opacity: 0 }} />
        <div ref={flashRef} aria-hidden="true" className="absolute inset-0 bg-[hsl(var(--background))] pointer-events-none" style={{ opacity: 0 }} />
      </div>
    </section>
  );
};

export default FlyScene;
