import artwork1 from "@/assets/artwork-1.jpg";
import artwork5 from "@/assets/artwork-5.jpg";
import artwork3 from "@/assets/artwork-3.jpg";

import { useArtworks } from "@/hooks/use-artworks";

const HeroSection = () => {
  const { data: artworks = [] } = useArtworks();
  const [img1, img2, img3] = [
    artworks[0]?.image_url ?? artwork1,
    artworks[1]?.image_url ?? artwork3,
    artworks[2]?.image_url ?? artwork5,
  ];
  return (
    <section id="home" className="pt-16 min-h-screen flex items-center bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-2">
              <p className="font-body text-sm uppercase tracking-[0.3em] text-muted-foreground">
                Charcoal · Soft Pastels · Acrylics
              </p>
              <h1 className="font-display text-5xl md:text-7xl font-bold leading-[1.1] text-foreground">
                Neelu
                <br />
                <span className="text-gradient italic">Kanwaria</span>
              </h1>
            </div>
            <p className="font-body text-lg text-muted-foreground max-w-md leading-relaxed">
              Paintings and drawings that give voice to unspoken emotion — the faces, struggles and quiet strength of everyday people.
            </p>
            <div className="flex gap-4">
              <a
                href="#portfolio"
                className="inline-flex items-center px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-body font-medium text-sm hover:opacity-90 transition-opacity"
              >
                View Portfolio
              </a>
              <a
                href="#contact"
                className="inline-flex items-center px-8 py-3.5 rounded-full border border-border text-foreground font-body font-medium text-sm hover:bg-secondary transition-colors"
              >
                Get in Touch
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <img
                  src={img1}
                  alt="Artwork by Neelu Kanwaria"
                  className="w-full h-64 object-cover hover:scale-105 transition-transform duration-500"
                  width={800}
                  height={1024}
                />
              </div>
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <img
                  src={img2}
                  alt="Artwork by Neelu Kanwaria"
                  className="w-full h-48 object-cover hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  width={800}
                  height={800}
                />
              </div>
            </div>
            <div className="pt-8">
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <img
                  src={img3}
                  alt="Artwork by Neelu Kanwaria"
                  className="w-full h-80 object-cover hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  width={800}
                  height={1024}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
