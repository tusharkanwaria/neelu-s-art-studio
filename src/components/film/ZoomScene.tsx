import { useCallback, useRef } from "react";
import { formatSize } from "@/lib/artworks";
import { ease, lerp, seg, useScene } from "@/lib/scene";
import { useStageSize } from "./useStageSize";
import { ratio, useFilmWorks } from "./works";

/*
 * Scene 3. One painting, and the camera falls into it: the work turns slowly
 * like a vortex while it fills the screen, until only its dark centre is left.
 */
const ZoomScene = () => {
  const { zoom: art } = useFilmWorks();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLParagraphElement>(null);
  const line2Ref = useRef<HTMLDivElement>(null);
  const blackRef = useRef<HTMLDivElement>(null);
  const { w: vw, h: vh } = useStageSize(stageRef, Boolean(art));

  const render = useCallback((p: number) => {
    const inT = ease.outCubic(seg(p, 0, 0.18));
    const dive = ease.inOutCubic(seg(p, 0.2, 0.92));
    const scale = lerp(0.82, 1, inT) * lerp(1, 5.2, dive);
    const rot = lerp(-8, 0, inT) + dive * 28;
    if (artRef.current) {
      artRef.current.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
      artRef.current.style.opacity = inT.toFixed(3);
    }
    if (vignetteRef.current) vignetteRef.current.style.opacity = lerp(0.4, 1, dive).toFixed(3);
    const a = seg(p, 0.06, 0.16) * (1 - seg(p, 0.3, 0.38));
    if (line1Ref.current) {
      line1Ref.current.style.opacity = a.toFixed(3);
      line1Ref.current.style.letterSpacing = `${lerp(0.02, 0.18, seg(p, 0.06, 0.38)).toFixed(3)}em`;
    }
    const b = seg(p, 0.5, 0.6) * (1 - seg(p, 0.8, 0.88));
    if (line2Ref.current) {
      line2Ref.current.style.opacity = b.toFixed(3);
      line2Ref.current.style.transform = `translateY(${((1 - seg(p, 0.5, 0.62)) * 30).toFixed(1)}px)`;
    }
    if (blackRef.current) blackRef.current.style.opacity = ease.inCubic(seg(p, 0.86, 0.98)).toFixed(3);
  }, []);

  useScene(sectionRef, render, { ready: Boolean(art) });

  if (!art) return null;
  const r = ratio(art);
  const h = Math.min(vh * 0.8, (vw * 0.86) / r);

  return (
    <section ref={sectionRef} data-nav="dark" aria-label={`${art.title}, up close`} className="relative bg-[var(--ink-night)]" style={{ height: "300svh" }}>
      <div ref={stageRef} className="film-grain sticky top-0 h-[100svh] w-full overflow-hidden" style={{ overflow: "clip" }}>
        <div
          ref={artRef}
          className="absolute left-1/2 top-1/2 will-change-transform"
          style={{ height: h, width: h * r, transformOrigin: "50% 48%", opacity: 0 }}
        >
          <img src={art.image_url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
        </div>
        <div
          ref={vignetteRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_35%,rgb(0_0_0/0.85)_100%)]"
        />
        <p
          ref={line1Ref}
          className="absolute inset-x-0 top-[16svh] text-center font-hero text-[clamp(2.5rem,7vw,6rem)] text-[hsl(50_13%_94%)] pointer-events-none"
          style={{ opacity: 0 }}
        >
          Look closer.
        </p>
        <div ref={line2Ref} className="absolute inset-x-0 bottom-[14svh] text-center px-6 pointer-events-none" style={{ opacity: 0 }}>
          <p className="font-display italic text-[clamp(2rem,5vw,3.75rem)] text-[hsl(50_13%_95%)] [text-shadow:0_2px_30px_rgb(0_0_0/0.8)]">{art.title}</p>
          <p className="mt-2 font-body text-white/80 [text-shadow:0_1px_12px_rgb(0_0_0/0.9)]">
            {[art.medium, formatSize(art)].filter(Boolean).join(", ")}
          </p>
        </div>
        <div ref={blackRef} aria-hidden="true" className="absolute inset-0 bg-[var(--ink-night)] pointer-events-none" style={{ opacity: 0 }} />
      </div>
    </section>
  );
};

export default ZoomScene;
