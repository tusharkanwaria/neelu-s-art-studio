import portrait from "@/assets/artist-portrait.jpg";

const AboutSection = () => {
  return (
    <section id="about" className="py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="relative">
            <div className="rounded-2xl overflow-hidden shadow-xl">
              <img
                src={portrait}
                alt="Neelu Kanwaria in her studio"
                className="w-full h-[500px] object-cover"
                loading="lazy"
                width={800}
                height={1024}
              />
            </div>
            <div className="absolute -bottom-6 -right-6 bg-primary text-primary-foreground rounded-xl p-6 shadow-lg hidden md:block">
              <p className="font-display text-3xl font-bold">30+</p>
              <p className="font-body text-sm">Years of Artistry</p>
            </div>
          </div>

          <div className="space-y-6">
            <p className="font-body text-sm uppercase tracking-[0.3em] text-muted-foreground">
              About the Artist
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground leading-tight">
              Where Emotion
              <br />
              <span className="italic text-primary">Finds Its Voice</span>
            </h2>
            <div className="space-y-4 font-body text-muted-foreground leading-relaxed">
              <p>
                Neelu Kanwaria paints what words cannot say. For her, art is a language of its own — a way to give shape to the quiet emotions, struggles and strength of everyday human life.
              </p>
              <p>
                The faces of ordinary people return again and again in her work, often brought to life through her distinctive pour painting technique. She works across charcoal, soft pastels and acrylics.
              </p>
              <p>
                A graduate of the Rajasthan School of Art, Neelu has been practising for more than 30 years and has exhibited her work in India and abroad.
              </p>
            </div>
            <div className="flex gap-8 pt-4">
              <div>
                <p className="font-display text-2xl font-bold text-foreground">30+</p>
                <p className="font-body text-sm text-muted-foreground">Years of Practice</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-foreground">3</p>
                <p className="font-body text-sm text-muted-foreground">Core Mediums</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-foreground">India & Abroad</p>
                <p className="font-body text-sm text-muted-foreground">Exhibitions</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
