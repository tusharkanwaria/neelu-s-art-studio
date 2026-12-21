import atExhibition from "@/assets/exhibitions/at-exhibition-1.jpg";
import ParallaxPhoto from "@/components/ParallaxPhoto";
import Reveal, { RevealHeading } from "@/components/Reveal";

const AboutSection = () => {

  return (
    <section id="about" className="py-24 md:py-36 scroll-mt-16">

      <div className="container grid md:grid-cols-12 gap-12 md:gap-10">
        <div className="md:col-span-4">
          <Reveal as="figure" variant="mask" className="max-w-[380px]">
            <ParallaxPhoto src={atExhibition} alt="Neelu Kanwaria beside one of her paintings at an exhibition" position="object-[50%_30%]" />
            <figcaption className="mt-3 font-body text-sm text-muted-foreground">Neelu Kanwaria with one of her paintings</figcaption>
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
