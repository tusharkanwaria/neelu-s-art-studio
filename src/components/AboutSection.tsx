import { useCallback, useRef } from "react";
import artistPortrait from "@/assets/artist-portrait.jpg";
import ScrollLit from "@/components/ScrollLit";
import Reveal, { RevealHeading } from "@/components/Reveal";
import { useReducedMotion, useScrollFrame } from "@/lib/motion";

const AboutSection = () => {
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const reduced = useReducedMotion();

  // The portrait drifts a little slower than the page.
  const frame = useCallback(() => {
    const f = frameRef.current;
    const img = imgRef.current;
    if (!f || !img) return;
    const r = f.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 around the middle
    img.style.transform = `translate3d(0, ${(p * -36).toFixed(1)}px, 0) scale(1.12)`;
  }, []);
  useScrollFrame(frame, !reduced);

  return (
    <section id="about" className="py-24 md:py-36 scroll-mt-16">
      <div className="container">
        <ScrollLit
          className="font-display text-[1.75rem] leading-[1.3] md:text-[2.6rem] md:leading-[1.25] lg:text-[3.1rem] max-w-[22ch] md:max-w-[26ch] [text-wrap:pretty]"
          text="For Neelu Kanwaria, art is a language of its own: a way to give shape to the feelings people carry quietly, and to the struggle and strength of everyday life."
        />
      </div>

      <div className="container mt-20 md:mt-32 grid md:grid-cols-12 gap-12 md:gap-10">
        <div className="md:col-span-4">
          <Reveal as="figure" variant="mask" className="max-w-[380px]">
            <div ref={frameRef} className="overflow-hidden aspect-[4/5] bg-secondary">
              <img
                ref={imgRef}
                src={artistPortrait}
                alt="Neelu Kanwaria"
                loading="lazy"
                className="w-full h-full object-cover object-top will-change-transform"
                style={{ transform: "scale(1.12)" }}
              />
            </div>
            <figcaption className="mt-3 font-body text-sm text-muted-foreground">Neelu Kanwaria, Jaipur</figcaption>
          </Reveal>
        </div>

        <div className="md:col-span-7 md:col-start-6">
          <RevealHeading className="font-hero text-5xl md:text-6xl" lines={["About"]} />
          <Reveal className="mt-10 space-y-6 font-body text-lg leading-[1.75] text-foreground/85 max-w-[62ch]">
            <p>
              The faces of ordinary people return again and again in her work: a single head pushed out of thick paint
              with a palette knife, or a crowd of them pressed together inside one oval. She works in charcoal, acrylic,
              soft pastels and pour painting, where colour is poured and guided rather than brushed.
            </p>
            <p>
              She trained in painting at the Rajasthan School of Art in Jaipur, graduating in 1999, and later completed a
              master's in drawing and painting. Since her first student shows in 1996 she has exhibited across India and
              abroad, from Hawa Mahal and Jawahar Kala Kendra in Jaipur, where she has held solo exhibitions, to the Nepal Art
              Council, the Museum of Kangra Art and an international exhibition in Jakarta.
            </p>
            <p>
              She has been interviewed on DD Rajasthan and All India Radio, sits on juries for art competitions, and leads art
              camps and workshops, including for disabled students and for children from Jaipur's slum communities.
            </p>
          </Reveal>

          <dl className="mt-14 grid grid-cols-1 sm:grid-cols-[auto_auto_auto] sm:justify-start gap-6 sm:gap-x-12 border-t border-border pt-8">
            {[
              ["Trained at", "Rajasthan School of Art"],
              ["Based in", "Jaipur"],
              ["Exhibited", "India and abroad"],
            ].map(([dt, dd], i) => (
              <Reveal key={dt} delay={i * 120}>
                <dt className="font-body text-sm text-muted-foreground">{dt}</dt>
                <dd className="mt-1 font-display text-xl leading-snug [text-wrap:balance]">{dd}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
