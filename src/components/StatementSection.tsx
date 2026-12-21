import Reveal, { RevealHeading } from "@/components/Reveal";
import ScrollLit from "@/components/ScrollLit";
import ParallaxPhoto from "@/components/ParallaxPhoto";
import artistPortrait from "@/assets/artist-portrait.jpg";

// Her artist's statement: the theme that runs through the faces and crowds.
const StatementSection = () => (
  <section id="statement" aria-labelledby="statement-title" className="py-24 md:py-36 scroll-mt-16">
    <div className="container">
      <RevealHeading
        as="h2"
        id="statement-title"
        className="font-hero text-[clamp(2.75rem,7vw,6.25rem)] leading-[0.95] max-w-[14ch]"
        lines={["The struggles", "of common people"]}
      />
      <Reveal as="p" delay={250} className="mt-6 font-display text-xl md:text-2xl text-foreground/75">
        Rooted in culture, faith and spirituality
      </Reveal>

      <ScrollLit
        className="mt-16 md:mt-24 font-display text-[1.6rem] leading-[1.35] md:text-[2.4rem] md:leading-[1.28] lg:text-[2.8rem] max-w-[24ch] md:max-w-[30ch] [text-wrap:pretty]"
        text="“Society may divide people through inequality, discrimination and social status, but our cultural roots, faith and shared humanity connect us.”"
      />

      {/* Her portrait on the left of her words on big screens; below them on phones. */}
      <div className="mt-16 md:mt-24 grid md:grid-cols-12 gap-12 md:gap-10 items-start">
        <Reveal as="figure" variant="mask" className="order-2 md:order-1 md:col-span-4 w-full max-w-[440px] mx-auto md:mx-0">
          <ParallaxPhoto src={artistPortrait} alt="Neelu Kanwaria" className="aspect-[4/5]" drift={50} />
          <figcaption className="mt-4 flex items-baseline justify-between gap-4 font-body">
            <span className="font-display italic text-2xl text-foreground">Neelu Kanwaria</span>
            <span className="text-sm text-muted-foreground">Painter, Jaipur</span>
          </figcaption>
        </Reveal>
        <Reveal className="order-1 md:order-2 md:col-span-7 md:col-start-6 space-y-6 font-body text-lg leading-[1.75] text-foreground/85 max-w-[62ch]">
          <p>
            My artwork explores the struggles of ordinary people living in a society marked by inequality, discrimination and
            social divisions. Through abstract human faces, distorted expressions and layered forms, I portray the pain,
            silence, hardships and untold stories of common people.
          </p>
          <p>
            Despite social injustice, economic differences and discrimination based on class, caste and identity, people
            remain deeply connected to their cultural roots, religious beliefs, traditions and spirituality.
          </p>
          <p>
            These roots become a source of strength, identity and resilience. My work reflects the conflict between social
            realities and the human spirit's continuous search for dignity, equality and belonging.
          </p>
        </Reveal>
      </div>
    </div>
  </section>
);

export default StatementSection;
