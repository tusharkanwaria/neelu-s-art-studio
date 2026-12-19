import { useState } from "react";
import { Link } from "react-router-dom";
import { useOpenArtwork } from "@/lib/transition";
import { Artwork, formatPrice, formatSize, imgSrcSet } from "@/lib/artworks";

/** A matted artwork with its museum-style wall label underneath. */
export const SoldMark = ({ status, large = false }: { status: Artwork["status"]; large?: boolean }) =>
  status === "sold" ? (
    <span className="inline-flex items-center gap-1.5">
      <span className={`red-dot ${large ? "!w-4 !h-4" : ""}`} aria-hidden="true" /> Sold
    </span>
  ) : status === "reserved" ? (
    <span className="inline-flex items-center gap-1.5">
      <span className={`red-ring ${large ? "!w-4 !h-4" : ""}`} aria-hidden="true" /> Reserved
    </span>
  ) : null;

export const WallLabel = ({ art, large = false }: { art: Artwork; large?: boolean }) => (
  <div className={large ? "space-y-1" : "space-y-0.5"}>
    <p className={large ? "font-display italic text-3xl md:text-4xl leading-tight" : "wall-label-title"}>
      {art.title}
      {art.year ? <span className="not-italic text-muted-foreground">, {art.year}</span> : null}
    </p>
    <p className={large ? "font-body text-base text-muted-foreground" : "wall-label-meta"}>{art.medium}</p>
    {formatSize(art) && <p className={large ? "font-body text-base text-muted-foreground" : "wall-label-meta"}>{formatSize(art)}</p>}
    <p className={large ? "font-body text-base text-foreground pt-1" : "wall-label-meta text-foreground/90"}>
      {art.status === "available" ? formatPrice(art.price) : <SoldMark status={art.status} />}
    </p>
  </div>
);

/** Artwork image that reserves its space (no jumping) and fades in when loaded. */
export const ArtImage = ({
  art,
  eager = false,
  className = "",
  sizes = "(min-width: 1024px) 30vw, (min-width: 480px) 45vw, 90vw",
}: {
  art: Artwork;
  eager?: boolean;
  className?: string;
  sizes?: string;
}) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <img
      src={art.image_url}
      srcSet={imgSrcSet(art)}
      sizes={imgSrcSet(art) ? sizes : undefined}
      alt={art.title}
      width={art.image_w ?? undefined}
      height={art.image_h ?? undefined}
      style={art.image_w && art.image_h ? { aspectRatio: `${art.image_w} / ${art.image_h}` } : undefined}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onLoad={() => setLoaded(true)}
      ref={(el) => {
        if (el?.complete && el.naturalWidth) setLoaded(true);
      }}
      className={`${loaded ? "opacity-100" : "opacity-0"} ${className}`}
    />
  );
};

const ArtCard = ({ art, eager = false }: { art: Artwork; eager?: boolean }) => {
  const open = useOpenArtwork();
  return (
  <Link
    to={`/art/${art.id}`}
    onClick={(e) => open(e, `/art/${art.id}`, e.currentTarget.querySelector<HTMLElement>(".mat"))}
    className="group block break-inside-avoid mb-10 md:mb-16"
  >
    <div className="mat transition-transform duration-500 ease-out group-hover:-translate-y-1">
      <ArtImage art={art} eager={eager} />
    </div>
    <div className="pt-4 pl-0.5">
      <WallLabel art={art} />
    </div>
  </Link>
  );
};

export default ArtCard;
