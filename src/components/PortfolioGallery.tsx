import { useEffect, useMemo, useState } from "react";
import { useArtworks } from "@/hooks/use-artworks";
import ArtCard from "@/components/ArtCard";
import Reveal, { RevealHeading } from "@/components/Reveal";

type Filter = "all" | "available" | "sold";

const Tab = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    onClick={onClick}
    aria-pressed={active}
    className={`shrink-0 py-2.5 font-body text-[0.95rem] border-b transition-colors ${
      active ? "text-foreground border-foreground" : "text-muted-foreground border-transparent hover:text-foreground"
    }`}
  >
    {children}
  </button>
);

const useColumns = () => {
  const get = () => (window.innerWidth >= 1024 ? 3 : window.innerWidth >= 480 ? 2 : 1);
  const [cols, setCols] = useState(get);
  useEffect(() => {
    const onResize = () => setCols(get());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return cols;
};

const PAGE = 12;

const PortfolioGallery = () => {
  const { data: artworks = [], isLoading, isError } = useArtworks();
  const cols = useColumns();
  const [status, setStatus] = useState<Filter>("all");
  const [medium, setMedium] = useState("all");
  const [limit, setLimit] = useState(PAGE); // show the first works, then more on request

  const mediums = useMemo(() => [...new Set(artworks.map((a) => a.medium).filter(Boolean))], [artworks]);
  const counts = useMemo(
    () => ({
      all: artworks.length,
      available: artworks.filter((a) => a.status === "available").length,
      sold: artworks.filter((a) => a.status === "sold").length,
    }),
    [artworks],
  );

  const filtered = artworks.filter(
    (a) =>
      (status === "all" || a.status === status) &&
      (medium === "all" || a.medium === medium),
  );
  const shown = filtered.slice(0, limit);

  return (
    <section id="works" className="py-24 md:py-32 scroll-mt-16">
      <div className="container">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-12 md:mb-16">
          <RevealHeading className="font-hero text-5xl md:text-7xl" lines={["Works"]} />

          <div className="space-y-4 md:text-right">
            <div className="flex flex-wrap gap-x-6 md:justify-end">
              <Tab active={status === "all"} onClick={() => setStatus("all")}>
                All <span className="text-muted-foreground">({counts.all})</span>
              </Tab>
              <Tab active={status === "available"} onClick={() => setStatus("available")}>
                Available <span className="text-muted-foreground">({counts.available})</span>
              </Tab>
              <Tab active={status === "sold"} onClick={() => setStatus("sold")}>
                Sold <span className="text-muted-foreground">({counts.sold})</span>
              </Tab>
            </div>
            {mediums.length > 1 && (
              <div className="flex gap-x-6 overflow-x-auto -mx-5 px-5 py-1 md:overflow-visible md:flex-wrap md:justify-end md:mx-0 md:px-0">
                <Tab active={medium === "all"} onClick={() => setMedium("all")}>
                  Every medium
                </Tab>
                {mediums.map((m) => (
                  <Tab key={m} active={medium === m} onClick={() => setMedium(m)}>
                    {m}
                  </Tab>
                ))}
              </div>
            )}
          </div>
        </div>

        {isLoading && <p className="font-body text-muted-foreground">Loading the works…</p>}
        {isError && <p className="font-body text-muted-foreground">The works could not be loaded. Refresh the page to try again.</p>}
        {!isLoading && !isError && filtered.length === 0 && (
          <p className="font-body text-muted-foreground">Nothing here yet. New works are added regularly.</p>
        )}

        {/* Newest first, reading left to right: deal works into columns round-robin. */}
        <div className="flex gap-6 sm:gap-8 lg:gap-14 items-start">
          {Array.from({ length: cols }, (_, c) => (
            <div key={c} className="flex-1 min-w-0">
              {shown
                .filter((_, i) => i % cols === c)
                .map((art, j) => (
                  <Reveal key={art.id} variant="tilt" delay={c * 120}>
                    <ArtCard art={art} eager={j < 2} />
                  </Reveal>
                ))}
            </div>
          ))}
        </div>

        {filtered.length > shown.length && (
          <div className="mt-6 flex flex-col items-center gap-3">
            <p className="font-body text-sm text-muted-foreground">
              Showing {shown.length} of {filtered.length} works
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button onClick={() => setLimit((n) => n + PAGE)} className="btn-line">
                Show {Math.min(PAGE, filtered.length - shown.length)} more
              </button>
              <button onClick={() => setLimit(Infinity)} className="btn-line">
                Show all {filtered.length}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default PortfolioGallery;
