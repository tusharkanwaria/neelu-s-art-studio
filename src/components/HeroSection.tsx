import { Link } from "react-router-dom";
import { useArtworks } from "@/hooks/use-artworks";
import { ArtImage, WallLabel } from "@/components/ArtCard";

// The entrance wall of an exhibition: her name, one line of intent, and one work.
const HeroSection = () => {
  const { data: artworks = [] } = useArtworks();
  const featured = artworks.find((a) => a.status === "available") ?? artworks[0];

  return (
    <section id="home" className="pt-24 lg:pt-28 pb-16 md:pb-24">
      <div className="container grid md:grid-cols-12 gap-12 md:gap-10 items-center">
        <div className="md:col-span-5">
          <h1 className="font-hero text-[3.6rem] leading-[0.95] sm:text-7xl lg:text-[6.5rem]">
            Neelu
            <br />
            Kanwaria
          </h1>
          <p className="mt-8 max-w-sm font-body text-lg leading-relaxed text-foreground/80">
            Paintings and drawings of ordinary faces, and the feelings they carry without saying.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#works" className="btn-ink">
              See the works
            </a>
            <a href="#contact" className="btn-line">
              Commission a piece
            </a>
          </div>
        </div>

        <div className="md:col-span-6 md:col-start-7">
          {featured ? (
            <Link to={`/art/${featured.id}`} className="block w-fit max-w-full md:ml-auto settle">
              <div className="mat">
                <ArtImage art={featured} eager className="md:!w-auto md:max-h-[58vh]" />
              </div>
              <div className="pt-4">
                <WallLabel art={featured} />
              </div>
            </Link>
          ) : (
            <div className="aspect-[4/5] bg-secondary/60 max-w-[560px] ml-auto" aria-hidden="true" />
          )}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
