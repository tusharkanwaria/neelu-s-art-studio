import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ease, lerp, seg, useScene } from "@/lib/scene";
import { useStageSize } from "./useStageSize";
import { ratio, useFilmWorks } from "./works";

/*
 * Scene 1. Her name fills a dark screen, and a painting shows only through the
 * letters. Scrolling flies the camera into the "l" until the painting fills the
 * screen; the name settles over it; the painting shrinks to a card while her other
 * works are thrown in around it like prints on a table; then a white flash.
 */

const NAME = "Neelu";
const ZOOM_LETTER = 3; // the "l": a clean vertical stroke to fly through

// Where the other works land around the centre (fractions of half the stage), and their tilt.
const SPOTS_WIDE = [
  [-0.62, -0.44, -7],
  [0.6, -0.5, 6],
  [-0.64, 0.5, 5],
  [0.62, 0.46, -5],
  [-0.9, 0.0, -3],
  [0.9, -0.04, 4],
];
const SPOTS_TALL = [
  [-0.55, -0.56, -7],
  [0.55, -0.6, 6],
  [-0.55, 0.58, 5],
  [0.55, 0.56, -6],
  [-0.62, 0.02, 3],
  [0.62, -0.02, -3],
];

const IntroScene = () => {
  const { works, intro } = useFilmWorks();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const { w: vw, h: vh } = useStageSize(stageRef, Boolean(intro));

  const cardRef = useRef<HTMLDivElement>(null);
  const maskGroupRef = useRef<SVGGElement>(null);
  const outlineRef = useRef<SVGGElement>(null);
  const textRef = useRef<SVGTextElement>(null);
  const veilRef = useRef<SVGRectElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const flyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const origin = useRef({ x: 0, y: 0 });
  const [fontsReady, setFontsReady] = useState(false);

  const tall = vh > vw;
  const others = useMemo(() => works.filter((w) => w.id !== intro?.id).slice(0, 6), [works, intro]);

  // The painting's resting size as a card in the middle, and how much it must be
  // scaled up to cover the whole screen at the start.
  const ar = ratio(intro);
  const maxW = vw * (tall ? 0.56 : 0.3);
  const maxH = vh * (tall ? 0.42 : 0.56);
  const cardW = Math.min(maxW, maxH * ar);
  const cardH = cardW / ar;
  const cover = Math.max(vw / cardW, vh / cardH) * 1.02;
  const fontSize = Math.min(vw * (tall ? 0.29 : 0.3), vh * 0.42);
  const flySize = tall ? vw * 0.27 : Math.min(vw * 0.15, vh * 0.26);

  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => alive && setFontsReady(true));
    return () => {
      alive = false;
    };
  }, []);

  // The point to zoom into: the middle of the "l".
  useLayoutEffect(() => {
    const t = textRef.current;
    if (!t) return;
    try {
      const box = t.getExtentOfChar(ZOOM_LETTER);
      origin.current = { x: box.x + box.width / 2, y: box.y + box.height * 0.55 };
    } catch {
      origin.current = { x: vw / 2, y: vh / 2 };
    }
  }, [vw, vh, fontSize, fontsReady, intro]);

  const render = useCallback(
    (p: number) => {
      // 1 · Fly into the letter (0.10 → 0.56)
      const zoomT = seg(p, 0.1, 0.56);
      const s = 1 + ease.inExpo(zoomT) * 90;
      const { x, y } = origin.current;
      const tf = `translate(${x} ${y}) scale(${s.toFixed(4)}) translate(${-x} ${-y})`;
      maskGroupRef.current?.setAttribute("transform", tf);
      outlineRef.current?.setAttribute("transform", tf);
      if (outlineRef.current) outlineRef.current.style.opacity = String(1 - seg(p, 0.08, 0.25));
      if (veilRef.current) veilRef.current.style.opacity = String(1 - seg(p, 0.5, 0.56));

      // 2 · The painting: a slow push while seen through the letters, then it
      // shrinks to a card in the middle (0.70 → 0.88).
      const shrink = ease.inOutCubic(seg(p, 0.7, 0.88));
      const push = lerp(1.14, 1, ease.outCubic(seg(p, 0, 0.56)));
      const scale = lerp(cover * push, 1, shrink);
      const lift = 1 + seg(p, 0.9, 1) * 0.12;
      if (cardRef.current) {
        cardRef.current.style.transform = `translate(-50%, -50%) scale(${(scale * lift).toFixed(4)}) rotate(${(shrink * -2).toFixed(2)}deg)`;
        cardRef.current.style.setProperty("--mat", String(shrink));
      }

      // 3 · Her name over the full painting (0.56 → 0.76)
      const tIn = ease.outCubic(seg(p, 0.56, 0.66));
      const tOut = seg(p, 0.72, 0.78);
      if (titleRef.current) {
        titleRef.current.style.opacity = String(tIn * (1 - tOut));
        titleRef.current.style.transform = `translateY(${((1 - tIn) * 40 - tOut * 30).toFixed(1)}px)`;
      }
      if (shadeRef.current) shadeRef.current.style.opacity = String(seg(p, 0.52, 0.62) * (1 - seg(p, 0.7, 0.82)) * 0.9);

      // 4 · The other works fly in from off-screen and land around it (0.72 → 0.92)
      const spots = tall ? SPOTS_TALL : SPOTS_WIDE;
      flyRefs.current.forEach((el, i) => {
        if (!el) return;
        const [fx, fy, rot] = spots[i % spots.length];
        const t = ease.outCubic(seg(p, 0.72 + i * 0.022, 0.86 + i * 0.012));
        const dx = (fx * vw) / 2;
        const dy = (fy * vh) / 2;
        const far = 2.6;
        const xx = lerp(dx * far, dx, t);
        const yy = lerp(dy * far, dy, t);
        const ry = lerp(fx > 0 ? -70 : 70, 0, t);
        const rx = lerp(fy > 0 ? -50 : 50, 0, t);
        el.style.opacity = t > 0 ? "1" : "0";
        el.style.transform = `translate(-50%, -50%) translate3d(${xx.toFixed(1)}px, ${yy.toFixed(1)}px, ${((1 - t) * 300).toFixed(1)}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotate(${lerp(rot * 4, rot, t).toFixed(1)}deg) scale(${lift.toFixed(3)})`;
      });

      // 5 · Scroll hint and the closing flash
      if (hintRef.current) hintRef.current.style.opacity = String(1 - seg(p, 0, 0.05));
      if (flashRef.current) flashRef.current.style.opacity = String(ease.inCubic(seg(p, 0.9, 1)));
    },
    [cover, vw, vh, tall],
  );

  useScene(sectionRef, render, { ready: Boolean(intro) });

  if (!intro) return null;

  return (
    <section ref={sectionRef} data-nav="dark" aria-labelledby="film-title" className="relative bg-[var(--ink-night)]" style={{ height: "360svh" }}>
      <div ref={stageRef} className="sticky top-0 h-[100svh] w-full overflow-hidden [perspective:1200px]" style={{ overflow: "clip" }}>
        {/* The painting */}
        <div
          ref={cardRef}
          className="film-card absolute left-1/2 top-1/2 will-change-transform"
          style={{ width: cardW, height: cardH, transform: `translate(-50%, -50%) scale(${cover * 1.14})` }}
        >
          <img src={intro.image_url} alt="" className="h-full w-full object-cover" decoding="async" />
        </div>

        {/* Works thrown in around it */}
        {others.map((a, i) => {
          const r = ratio(a);
          const w = r >= 1 ? flySize : flySize * r;
          const h = r >= 1 ? flySize / r : flySize;
          return (
            <div
              key={a.id}
              ref={(el) => (flyRefs.current[i] = el)}
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 bg-white p-[3%] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)] will-change-transform"
              style={{ width: w, height: h, opacity: 0 }}
            >
              <img src={a.image_sm_url ?? a.image_url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </div>
          );
        })}

        {/* The dark veil with her name cut out of it */}
        <svg className="absolute inset-0 h-full w-full pointer-events-none" width={vw} height={vh} aria-hidden="true">
          <defs>
            <mask id="film-name-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={vw} height={vh}>
              <rect x="0" y="0" width={vw} height={vh} fill="white" />
              <g ref={maskGroupRef}>
                <text
                  ref={textRef}
                  x={vw / 2}
                  y={vh / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily="'Libre Caslon Text', Georgia, serif"
                  fontWeight={700}
                  fontSize={fontSize}
                  letterSpacing={-fontSize * 0.02}
                  fill="black"
                >
                  {NAME}
                </text>
              </g>
            </mask>
          </defs>
          <rect ref={veilRef} x="0" y="0" width={vw} height={vh} fill="var(--ink-night)" mask="url(#film-name-mask)" />
          <g ref={outlineRef}>
            <text
              x={vw / 2}
              y={vh / 2}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily="'Libre Caslon Text', Georgia, serif"
              fontWeight={700}
              fontSize={fontSize}
              letterSpacing={-fontSize * 0.02}
              fill="none"
              stroke="hsl(50 13% 92% / 0.35)"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            >
              {NAME}
            </text>
          </g>
        </svg>

        {/* Legibility shade + her full name over the painting */}
        <div
          ref={shadeRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgb(0_0_0/0.15),rgb(0_0_0/0.7))]"
          style={{ opacity: 0 }}
        />
        <div ref={titleRef} className="absolute inset-x-0 bottom-[12svh] text-center px-6 pointer-events-none" style={{ opacity: 0 }}>
          <h1 id="film-title" className="font-hero text-[clamp(3rem,9vw,8rem)] leading-[0.9] text-[hsl(50_13%_95%)]">
            Neelu Kanwaria
          </h1>
          <p className="mt-5 font-body text-base md:text-lg text-white/75">Paintings and drawings, from her studio in Jaipur</p>
        </div>

        <div ref={hintRef} className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-3 font-body text-sm text-white/60 pointer-events-none">
          <span>Scroll</span>
          <span className="film-hint-line" aria-hidden="true" />
        </div>

        <div ref={flashRef} aria-hidden="true" className="absolute inset-0 bg-[hsl(var(--background))] pointer-events-none" style={{ opacity: 0 }} />
      </div>
    </section>
  );
};

export default IntroScene;
