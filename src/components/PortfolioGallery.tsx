import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useArtworks } from "@/hooks/use-artworks";
import { formatPrice, statusLabel } from "@/lib/artworks";

type Filter = "all" | "available" | "sold";

const statusFilters: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Available", value: "available" },
  { label: "Sold", value: "sold" },
];

const badge = { available: "gallery-badge-available", reserved: "gallery-badge-reserved", sold: "gallery-badge-sold" };

const chip = (active: boolean) =>
  `px-4 py-2 rounded-full font-body text-sm font-medium whitespace-nowrap transition-all ${
    active ? "bg-primary text-primary-foreground shadow-md" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
  }`;

const PortfolioGallery = () => {
  const { data: artworks = [], isLoading, isError } = useArtworks();
  const [status, setStatus] = useState<Filter>("all");
  const [medium, setMedium] = useState("all");

  const mediums = useMemo(() => [...new Set(artworks.map((a) => a.medium).filter(Boolean))], [artworks]);

  const filtered = artworks.filter(
    (a) =>
      (status === "all" || (status === "sold" ? a.status === "sold" : a.status !== "sold")) &&
      (medium === "all" || a.medium === medium),
  );

  return (
    <section id="portfolio" className="py-16 md:py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8 md:mb-12">
          <p className="font-body text-sm uppercase tracking-[0.3em] text-muted-foreground mb-2">Portfolio</p>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground">The Collection</h2>
        </div>

        <div className="flex justify-center gap-2 mb-3 overflow-x-auto pb-1">
          {statusFilters.map((f) => (
            <button key={f.value} onClick={() => setStatus(f.value)} className={chip(status === f.value)}>
              {f.label}
            </button>
          ))}
        </div>
        {mediums.length > 1 && (
          <div className="flex md:justify-center gap-2 mb-10 overflow-x-auto pb-1 -mx-4 px-4">
            <button onClick={() => setMedium("all")} className={chip(medium === "all")}>
              All mediums
            </button>
            {mediums.map((m) => (
              <button key={m} onClick={() => setMedium(m)} className={chip(medium === m)}>
                {m}
              </button>
            ))}
          </div>
        )}

        {isLoading && <p className="text-center font-body text-muted-foreground">Loading artworks…</p>}
        {isError && <p className="text-center font-body text-muted-foreground">Could not load artworks. Please refresh.</p>}
        {!isLoading && !isError && filtered.length === 0 && (
          <p className="text-center font-body text-muted-foreground">New artworks coming soon.</p>
        )}

        <div className="columns-2 lg:columns-3 gap-3 md:gap-5 space-y-3 md:space-y-5">
          {filtered.map((art, i) => (
            <Link
              key={art.id}
              to={`/art/${art.id}`}
              className="masonry-item block break-inside-avoid animate-fade-in group"
              style={{ animationDelay: `${Math.min(i, 8) * 0.06}s` }}
            >
              <div className="relative overflow-hidden rounded-xl">
                <img
                  src={art.image_url}
                  alt={art.title}
                  className="w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  loading="lazy"
                />
                {art.status !== "available" && (
                  <span className={`absolute top-2 left-2 ${badge[art.status]}`}>{statusLabel[art.status]}</span>
                )}
              </div>
              <div className="pt-2 pb-1 px-0.5">
                <h3 className="font-display text-base md:text-lg font-semibold text-foreground leading-tight">{art.title}</h3>
                <p className="font-body text-xs md:text-sm text-muted-foreground">
                  {art.status === "sold" ? art.medium : formatPrice(art.price)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PortfolioGallery;
