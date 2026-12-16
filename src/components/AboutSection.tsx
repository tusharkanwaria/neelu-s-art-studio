import artistPortrait from "@/assets/artist-portrait.jpg";

const AboutSection = () => (
  <section id="about" className="py-20 md:py-28 border-t border-border scroll-mt-16">
    <div className="container grid md:grid-cols-12 gap-12 md:gap-10">
      <div className="md:col-span-4">
        <img
          src={artistPortrait}
          alt="Neelu Kanwaria"
          loading="lazy"
          className="w-full max-w-[380px] aspect-[4/5] object-cover grayscale-[35%]"
        />
      </div>

      <div className="md:col-span-7 md:col-start-6">
        <h2 className="font-hero text-5xl md:text-6xl">About</h2>
        <div className="mt-10 space-y-6 font-body text-lg leading-[1.75] text-foreground/85 max-w-[62ch]">
          <p>
            For Neelu Kanwaria, art is a language of its own: a way to give shape to the emotions that people carry quietly,
            and to the struggles and strength of everyday life.
          </p>
          <p>
            The faces of ordinary people return again and again in her work, often brought to life through her pour painting
            technique, where colour is poured and guided rather than brushed. She also works in charcoal, soft pastels and
            acrylics.
          </p>
          <p>
            A graduate of the Rajasthan School of Art, she has been practising for more than thirty years and has exhibited in
            India and abroad.
          </p>
        </div>

        <dl className="mt-14 grid grid-cols-1 sm:grid-cols-[auto_auto_auto] sm:justify-start gap-6 sm:gap-x-12 border-t border-border pt-8">
          <div>
            <dt className="font-body text-sm text-muted-foreground">Practising</dt>
            <dd className="mt-1 font-display text-xl">Over thirty years</dd>
          </div>
          <div>
            <dt className="font-body text-sm text-muted-foreground">Trained at</dt>
            <dd className="mt-1 font-display text-xl leading-snug [text-wrap:balance]">Rajasthan School of Art</dd>
          </div>
          <div>
            <dt className="font-body text-sm text-muted-foreground">Exhibited</dt>
            <dd className="mt-1 font-display text-xl">India and abroad</dd>
          </div>
        </dl>
      </div>
    </div>
  </section>
);

export default AboutSection;
