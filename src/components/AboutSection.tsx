import artistPortrait from "@/assets/artist-portrait.jpg";

const AboutSection = () => (
  <section id="about" className="py-20 md:py-28 border-t border-border scroll-mt-16">
    <div className="container grid md:grid-cols-12 gap-12 md:gap-10">
      <div className="md:col-span-4">
        <figure className="max-w-[380px]">
          <img src={artistPortrait} alt="Neelu Kanwaria" loading="lazy" className="w-full aspect-[4/5] object-cover object-top" />
          <figcaption className="mt-3 font-body text-sm text-muted-foreground">Neelu Kanwaria, Jaipur</figcaption>
        </figure>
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
            She trained in painting at the Rajasthan School of Art in Jaipur, and holds an M.A. and a B.Ed. from the
            University of Rajasthan. She has shown her work across India and abroad, from Hawa Mahal in Jaipur to the Nepal
            Art Council and an international exhibition in Jakarta, and has led art workshops for children and for students
            with disabilities.
          </p>
        </div>

        <dl className="mt-14 grid grid-cols-1 sm:grid-cols-[auto_auto_auto] sm:justify-start gap-6 sm:gap-x-12 border-t border-border pt-8">
          <div>
            <dt className="font-body text-sm text-muted-foreground">Trained at</dt>
            <dd className="mt-1 font-display text-xl leading-snug [text-wrap:balance]">Rajasthan School of Art</dd>
          </div>
          <div>
            <dt className="font-body text-sm text-muted-foreground">Based in</dt>
            <dd className="mt-1 font-display text-xl">Jaipur</dd>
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
