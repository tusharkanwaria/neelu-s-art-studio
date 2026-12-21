import { useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { formatSize } from "@/lib/artworks";
import { ease, lerp, seg, usePointerTilt, useScene } from "@/lib/scene";
import { useStageSize } from "./useStageSize";
import { ratio, useFilmWorks } from "./works";

/*
 * Scene 4. A painting as a real object: a stretched canvas with depth, swinging
 * out of the dark edge-first, settling face on, then turning over to show the
 * back, where a studio label carries its details.
 */
const CanvasScene = () => {
  const { canvas: art } = useFilmWorks();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const objRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const tilt = usePointerTilt();
  const { w: vw, h: vh } = useStageSize(stageRef, Boolean(art));
  const tall = vh > vw;

  const render = useCallback(
    (p: number) => {
      const t = tilt.current;
      const arrive = ease.outCubic(seg(p, 0, 0.38));
      const settle = ease.inOutCubic(seg(p, 0.34, 0.48));
      const turn = ease.inOutCubic(seg(p, 0.62, 0.86));
      const ry = lerp(-105, -20, arrive) + settle * 20 + turn * 180 + t.x * 10;
      const rx = lerp(22, 6, arrive) * (1 - settle) + Math.sin(turn * Math.PI) * 10 - t.y * 7;
      const z = lerp(-900, 0, arrive) + Math.sin(turn * Math.PI) * -260;
      if (objRef.current) objRef.current.style.transform = `translate3d(-50%, -50%, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      if (shadowRef.current) {
        const face = Math.abs(Math.cos((ry * Math.PI) / 180));
        shadowRef.current.style.transform = `translateX(-50%) scaleX(${(0.25 + face * 0.75).toFixed(3)})`;
        shadowRef.current.style.opacity = (arrive * 0.9).toFixed(3);
      }
      // Its name and medium slide in from either side while it faces you.
      const cap = ease.outCubic(seg(p, 0.42, 0.52)) * (1 - seg(p, 0.6, 0.66));
      if (leftRef.current) {
        leftRef.current.style.opacity = cap.toFixed(3);
        leftRef.current.style.transform = `translateX(${((1 - cap) * -60).toFixed(1)}px)`;
      }
      if (rightRef.current) {
        rightRef.current.style.opacity = cap.toFixed(3);
        rightRef.current.style.transform = `translateX(${((1 - cap) * 60).toFixed(1)}px)`;
      }
      if (ctaRef.current) {
        const c = seg(p, 0.86, 0.94);
        ctaRef.current.style.opacity = c.toFixed(3);
        ctaRef.current.style.pointerEvents = c > 0.5 ? "auto" : "none";
      }
      // Comes out of the paper-coloured page and fades back into it.
      const flash = Math.max(1 - ease.outCubic(seg(p, 0, 0.08)), ease.inCubic(seg(p, 0.95, 1)));
      if (flashRef.current) flashRef.current.style.opacity = flash.toFixed(3);
      // Tell the navbar whether it sits over dark or (faded to) paper.
      const nav = flash > 0.5 ? "light" : "dark";
      if (sectionRef.current && sectionRef.current.dataset.nav !== nav) sectionRef.current.dataset.nav = nav;
    },
    [tilt],
  );

  useScene(sectionRef, render, { pointer: true, ready: Boolean(art) });

  if (!art) return null;
  const r = ratio(art);
  const W = Math.min(vw * (tall ? 0.8 : 0.5), vh * 0.6 * r);
  const H = W / r;
  const D = Math.max(10, W * 0.045);
  const size = formatSize(art);
  const face = "absolute left-1/2 top-1/2";

  return (
    <section ref={sectionRef} data-nav="dark" aria-label={`${art.title}, front and back`} className="relative bg-[var(--ink-night)]" style={{ height: "270svh" }}>
      <div
        ref={stageRef}
        className="film-grain sticky top-0 h-[100svh] w-full overflow-hidden"
        style={{ overflow: "clip", perspective: "1400px" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,hsl(40_6%_22%),var(--ink-night)_65%)]" aria-hidden="true" />
        <div
          ref={shadowRef}
          aria-hidden="true"
          className="absolute left-1/2 rounded-[50%] bg-black/70 blur-2xl"
          style={{ top: `calc(50% + ${H / 2 + 28}px)`, width: W * 0.9, height: 36, opacity: 0 }}
        />

        <div ref={objRef} className="film-3d absolute left-1/2 top-1/2 will-change-transform" style={{ width: W, height: H }}>
          {/* front */}
          <div className={face} style={{ width: W, height: H, transform: `translate(-50%,-50%) translateZ(${D / 2}px)` }}>
            <img src={art.image_url} alt={art.title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          </div>
          {/* back: raw canvas, stretcher bars, studio label */}
          <div
            className={`${face} canvas-back`}
            style={{ width: W, height: H, transform: `translate(-50%,-50%) rotateY(180deg) translateZ(${D / 2}px)` }}
          >
            <div className="absolute inset-0" style={{ boxShadow: `inset 0 0 0 ${Math.round(W * 0.055)}px #a7804f, inset 0 0 0 ${Math.round(W * 0.055) + 2}px rgb(0 0 0 / 0.18)` }} />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[46%] bg-[#fbfaf6] px-[4%] py-[3.5%] shadow-[0_2px_6px_rgb(0_0_0/0.25)] rotate-[-1.5deg] font-body text-[#2a2825]">
              <p className="font-display italic leading-tight" style={{ fontSize: Math.max(14, W * 0.042) }}>
                {art.title}
              </p>
              <p className="mt-[0.4em] leading-snug" style={{ fontSize: Math.max(10, W * 0.022) }}>
                Neelu Kanwaria
                <br />
                {art.medium}
                {size ? (
                  <>
                    <br />
                    {size}
                  </>
                ) : null}
                <br />
                Jaipur
              </p>
            </div>
          </div>
          {/* edges */}
          <div className={`${face} canvas-edge`} style={{ width: D, height: H, transform: `translate(-50%,-50%) rotateY(-90deg) translateZ(${W / 2}px)` }} />
          <div className={`${face} canvas-edge`} style={{ width: D, height: H, transform: `translate(-50%,-50%) rotateY(90deg) translateZ(${W / 2}px)` }} />
          <div className={`${face} canvas-edge`} style={{ width: W, height: D, transform: `translate(-50%,-50%) rotateX(90deg) translateZ(${H / 2}px)` }} />
          <div className={`${face} canvas-edge`} style={{ width: W, height: D, transform: `translate(-50%,-50%) rotateX(-90deg) translateZ(${H / 2}px)` }} />
        </div>

        {/* Its name and medium: either side of the painting on wide screens, above and below on phones */}
        <div className="absolute inset-x-0 top-[12svh] text-center px-6 md:inset-x-auto md:left-[5vw] md:top-1/2 md:-translate-y-1/2 md:text-left md:max-w-[22vw] md:px-0 pointer-events-none">
          <div ref={leftRef} style={{ opacity: 0 }}>
            <p className="font-hero text-[clamp(2.25rem,4vw,4rem)] leading-[0.95] text-[hsl(50_13%_94%)]">{art.title}</p>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-[20svh] text-center px-6 md:inset-x-auto md:bottom-auto md:right-[5vw] md:top-1/2 md:-translate-y-1/2 md:text-right md:max-w-[20vw] md:px-0 font-body text-white/70 pointer-events-none">
          <div ref={rightRef} style={{ opacity: 0 }}>
            <p>{art.medium}</p>
            {size && <p className="mt-1">{size}</p>}
          </div>
        </div>

        <div ref={ctaRef} className="absolute inset-x-0 bottom-[8svh] flex justify-center" style={{ opacity: 0, pointerEvents: "none" }}>
          <Link
            to={`/art/${art.id}`}
            className="inline-flex items-center justify-center px-6 py-3 bg-[hsl(50_13%_92%)] text-[#1e1d1b] font-body text-[0.95rem] font-medium hover:bg-white transition-colors"
          >
            See this painting
          </Link>
        </div>
        <div ref={flashRef} aria-hidden="true" className="absolute inset-0 bg-[hsl(var(--background))] pointer-events-none" />
      </div>
    </section>
  );
};

export default CanvasScene;
