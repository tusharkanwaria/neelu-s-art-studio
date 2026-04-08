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
              <p className="font-display text-3xl font-bold">15+</p>
              <p className="font-body text-sm">Years of Artistry</p>
            </div>
          </div>

          <div className="space-y-6">
            <p className="font-body text-sm uppercase tracking-[0.3em] text-muted-foreground">
              About the Artist
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground leading-tight">
              Where Tradition
              <br />
              <span className="italic text-primary">Meets Expression</span>
            </h2>
            <div className="space-y-4 font-body text-muted-foreground leading-relaxed">
              <p>
                Neelu Kanwaria is a celebrated Indian artist whose work bridges the rich heritage of traditional Indian art with contemporary expression. Working primarily in oil, watercolor, and charcoal, her pieces capture the soul of India — its vibrant villages, serene landscapes, and the grace of its people.
              </p>
              <p>
                With over 15 years of dedicated practice, Neelu has exhibited at prestigious galleries across India and has collectors worldwide. Her distinctive style combines bold brushwork with delicate detail, creating pieces that are both powerful and intimate.
              </p>
              <p>
                Each artwork is a meditation — a careful study of light, color, and emotion that invites the viewer to pause and feel deeply.
              </p>
            </div>
            <div className="flex gap-8 pt-4">
              <div>
                <p className="font-display text-2xl font-bold text-foreground">156</p>
                <p className="font-body text-sm text-muted-foreground">Artworks Created</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-foreground">23</p>
                <p className="font-body text-sm text-muted-foreground">Exhibitions</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-foreground">12</p>
                <p className="font-body text-sm text-muted-foreground">Awards</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
