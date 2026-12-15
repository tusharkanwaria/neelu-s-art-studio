import { useState } from "react";
import { useArtworks } from "@/hooks/use-artworks";
import { Artwork, formatPrice } from "@/lib/artworks";
import { site } from "@/config/site";

type Status = "all" | "available" | "sold";

const filters: { label: string; value: Status }[] = [
  { label: "All Works", value: "all" },
  { label: "Available", value: "available" },
  { label: "Sold", value: "sold" },
];

const PortfolioGallery = () => {
  const [activeFilter, setActiveFilter] = useState<Status>("all");
  const [selectedArt, setSelectedArt] = useState<Artwork | null>(null);

  const { data: artworks = [], isLoading } = useArtworks();
  const filtered = activeFilter === "all" ? artworks : artworks.filter((a) => a.status === activeFilter);

  return (
    <section id="portfolio" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="font-body text-sm uppercase tracking-[0.3em] text-muted-foreground mb-2">
            Portfolio
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground">
            The Collection
          </h2>
        </div>

        <div className="flex justify-center gap-3 mb-12">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setActiveFilter(f.value)}
              className={`px-6 py-2.5 rounded-full font-body text-sm font-medium transition-all ${
                activeFilter === f.value
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {isLoading && (
          <p className="text-center font-body text-muted-foreground">Loading artworks…</p>
        )}
        {!isLoading && filtered.length === 0 && (
          <p className="text-center font-body text-muted-foreground">New artworks coming soon.</p>
        )}

        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {filtered.map((art, i) => (
            <div
              key={art.id}
              className="masonry-item cursor-pointer animate-fade-in group relative"
              style={{ animationDelay: `${i * 0.08}s` }}
              onClick={() => setSelectedArt(art)}
            >
              <img
                src={art.image_url}
                alt={art.title}
                className="w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/40 transition-colors duration-300 flex items-end">
                <div className="p-4 w-full translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-background">
                        {art.title}
                      </h3>
                      <p className="font-body text-xs text-background/80">
                        {art.medium} · {art.status === "sold" ? "Sold" : formatPrice(art.price)}
                      </p>
                    </div>
                    <span
                      className={art.status === "available" ? "gallery-badge-available" : "gallery-badge-sold"}
                    >
                      {art.status === "available" ? "Available" : "Sold"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedArt && (
        <div
          className="fixed inset-0 z-50 bg-foreground/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedArt(null)}
        >
          <div
            className="bg-background rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedArt.image_url}
              alt={selectedArt.title}
              className="w-full max-h-[50vh] object-cover"
            />
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl font-bold text-foreground">
                  {selectedArt.title}
                </h3>
                <span
                  className={selectedArt.status === "available" ? "gallery-badge-available" : "gallery-badge-sold"}
                >
                  {selectedArt.status === "available" ? "Available" : "Sold"}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm font-body">
                <div>
                  <p className="text-muted-foreground">Medium</p>
                  <p className="font-medium text-foreground">{selectedArt.medium}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Size</p>
                  <p className="font-medium text-foreground">{selectedArt.size}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Price</p>
                  <p className="font-medium text-foreground">{formatPrice(selectedArt.price)}</p>
                </div>
              </div>
              {selectedArt.status === "available" && (
                <a
                  href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
                    `Hello, I am interested in your artwork "${selectedArt.title}" (${formatPrice(selectedArt.price)}).`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-2 px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-body text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  Ask on WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default PortfolioGallery;
