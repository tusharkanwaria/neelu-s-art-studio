import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isOpeningArtwork, markArtReady } from "@/lib/transition";
import type { Artwork } from "@/lib/artworks";
import { ArrowLeft, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import CursorLabel from "@/components/CursorLabel";
import Footer from "@/components/Footer";
import BuyForm from "@/components/BuyForm";
import Lightbox from "@/components/Lightbox";
import ArtCard, { ArtImage, SoldMark } from "@/components/ArtCard";
import { useArtworks } from "@/hooks/use-artworks";
import { fetchArtwork, formatPrice, formatSize, isCatalogue, isConfigured } from "@/lib/artworks";
import { site, whatsappLink } from "@/config/site";

const Row = ({ term, children }: { term: string; children: React.ReactNode }) => (
  <div className="grid grid-cols-[8.5rem_1fr] gap-4 py-3.5 border-b border-border">
    <dt className="text-muted-foreground">{term}</dt>
    <dd>{children}</dd>
  </div>
);

const ArtworkPage = () => {
  const { id = "" } = useParams();
  const qc = useQueryClient();
  const { data: art, isLoading, isError, refetch } = useQuery({
    queryKey: ["artwork", id],
    queryFn: () => fetchArtwork(id),
    // Arriving from the gallery: show what we already know at once.
    initialData: () => qc.getQueryData<Artwork[]>(["artworks"])?.find((a) => a.id === id),
    initialDataUpdatedAt: 0,
  });
  const { data: all = [] } = useArtworks();
  const [viewing, setViewing] = useState(false);
  const closeViewer = useCallback(() => setViewing(false), []);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);

  const [formVisible, setFormVisible] = useState(false);
  const enquiry = !isConfigured || isCatalogue(art?.id ?? id);
  // Arriving through the opening transition: the frame is already in place, so no fade-in
  // (decided once per painting, not on every re-render).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const skipSettle = useMemo(() => isOpeningArtwork(), [id]);
  const buyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    setSent(false);
    setViewing(false);
  }, [id]);

  // Tell a running page transition that the new frame is in place.
  useEffect(() => {
    if (art) markArtReady();
  }, [art]);

  // Structured data so search engines understand the page is an original artwork.
  useEffect(() => {
    if (!art) return;
    const el = document.createElement("script");
    el.type = "application/ld+json";
    const abs = (u: string) => new URL(u, window.location.origin).href;
    el.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "VisualArtwork",
      name: art.title,
      image: abs(art.image_url),
      artMedium: art.medium || undefined,
      artform: "Painting",
      dateCreated: art.year ? String(art.year) : undefined,
      height: art.height_cm ? { "@type": "Distance", name: `${art.height_cm} cm` } : undefined,
      width: art.width_cm ? { "@type": "Distance", name: `${art.width_cm} cm` } : undefined,
      description: art.description || undefined,
      creator: { "@type": "Person", name: "Neelu Kanwaria", url: window.location.origin },
      url: window.location.href,
    });
    document.head.appendChild(el);
    return () => el.remove();
  }, [art]);

  useEffect(() => {
    if (art) document.title = `${art.title} by Neelu Kanwaria`;
    return () => {
      document.title = "Neelu Kanwaria | Paintings and drawings";
    };
  }, [art]);

  const related = useMemo(() => {
    if (!art) return [];
    const others = all.filter((a) => a.id !== art.id);
    return [...others.filter((a) => a.medium === art.medium), ...others.filter((a) => a.medium !== art.medium)].slice(0, 3);
  }, [all, art]);

  // Neighbours in the gallery order, for stepping through the works.
  const navigate = useNavigate();
  const [prevArt, nextArt] = useMemo(() => {
    const i = all.findIndex((a) => a.id === (art?.id ?? id));
    if (i < 0 || all.length < 2) return [null, null];
    return [all[(i - 1 + all.length) % all.length], all[(i + 1) % all.length]];
  }, [all, id, art]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (viewing || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight" && nextArt) navigate(`/art/${nextArt.id}`);
      if (e.key === "ArrowLeft" && prevArt) navigate(`/art/${prevArt.id}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prevArt, nextArt, viewing, navigate]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: art?.title, text: `${art?.title} by Neelu Kanwaria`, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* cancelled */
    }
  };

  // Hide the sticky bar while the form itself is on screen.
  useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setFormVisible(e.isIntersecting), { rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [art]);

  const toBuy = () => buyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container pt-24 md:pt-32 pb-24">
        <Link to="/#works" className="inline-flex items-center gap-2 font-body text-[0.95rem] text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16} strokeWidth={1.5} /> All works
        </Link>

        {isLoading && <div className="mt-10 aspect-[4/5] max-w-xl bg-secondary/60 animate-pulse" aria-label="Loading" />}
        {isError && (
          <div className="py-24">
            <h1 className="font-hero text-4xl">This work could not be loaded.</h1>
            <p className="mt-3 font-body text-muted-foreground">Check your connection and try again.</p>
            <button onClick={() => refetch()} className="btn-line mt-8">
              Try again
            </button>
          </div>
        )}
        {!isLoading && !isError && !art && (
          <div className="py-24">
            <h1 className="font-display text-4xl">This work is no longer listed.</h1>
            <Link to="/#works" className="btn-line mt-8">
              See all works
            </Link>
          </div>
        )}

        {art && (
          <>
            <div className="mt-8 md:mt-12 grid md:grid-cols-12 gap-10 lg:gap-16 items-start">
              <div className="md:col-span-6 lg:col-span-7">
                <button onClick={() => setViewing(true)} className="group block w-full text-left" aria-label="View full screen">
                  <div
                    key={art.id}
                    data-vt-frame
                    style={{ viewTransitionName: "art-frame" }}
                    className={`mat ${skipSettle ? "" : "settle"} w-fit max-w-full mx-auto lg:mx-0`}
                  >
                    <ArtImage art={art} eager sizes="(min-width: 768px) 55vw, 95vw" className="!w-auto max-h-[72vh]" />
                  </div>
                  <span className="mt-3 inline-flex items-center gap-2 font-body text-sm text-muted-foreground group-hover:text-foreground">
                    <Maximize2 size={14} strokeWidth={1.5} /> View full screen
                  </span>
                </button>
                {prevArt && nextArt && (
                  <nav aria-label="More works" className="mt-8 grid grid-cols-2 gap-4 border-t border-border pt-5 font-body text-sm">
                    <Link to={`/art/${prevArt.id}`} className="group flex items-center gap-2 min-w-0 text-muted-foreground hover:text-foreground">
                      <ChevronLeft size={16} strokeWidth={1.5} className="shrink-0 transition-transform group-hover:-translate-x-0.5" />
                      <span className="truncate">
                        <span className="sr-only">Previous work: </span>
                        <span className="font-display italic text-base">{prevArt.title}</span>
                      </span>
                    </Link>
                    <Link to={`/art/${nextArt.id}`} className="group flex items-center justify-end gap-2 min-w-0 text-right text-muted-foreground hover:text-foreground">
                      <span className="truncate">
                        <span className="sr-only">Next work: </span>
                        <span className="font-display italic text-base">{nextArt.title}</span>
                      </span>
                      <ChevronRight size={16} strokeWidth={1.5} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </nav>
                )}
              </div>

              <div className="md:col-span-6 lg:col-span-5 font-body">
                <h1 className="font-display italic text-4xl md:text-5xl leading-[1.1]">{art.title}</h1>
                <p className="mt-3 text-lg text-muted-foreground">
                  {[art.medium, art.year].filter(Boolean).join(", ")}
                </p>
                <p className="mt-6 font-display text-3xl">
                  {art.status === "available" ? formatPrice(art.price) : <SoldMark status={art.status} large />}
                </p>

                <div className="mt-8 grid grid-cols-2 sm:flex sm:flex-wrap gap-3">
                  {art.status === "available" ? (
                    <button onClick={toBuy} className="btn-ink col-span-2">
                      {enquiry ? "Enquire to buy" : "Request to buy"}
                    </button>
                  ) : (
                    <Link to="/#contact" className="btn-ink col-span-2">
                      Ask about a similar work
                    </Link>
                  )}
                  <a
                    href={whatsappLink(`Hello, I have a question about "${art.title}". ${window.location.href}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-line"
                  >
                    Ask on WhatsApp
                  </a>
                  <button onClick={share} className="btn-line">
                    {copied ? "Link copied" : "Share"}
                  </button>
                </div>

                {art.description && (
                  <p className="mt-10 text-lg leading-[1.75] text-foreground/85 whitespace-pre-line max-w-[60ch]">{art.description}</p>
                )}

                <dl className="mt-10 border-t border-border text-[0.95rem]">
                  {art.medium && <Row term="Medium">{art.medium}</Row>}
                  {formatSize(art) && <Row term="Size">{formatSize(art)}</Row>}
                  {art.year && <Row term="Year">{art.year}</Row>}
                  {art.framing && <Row term="Framing">{art.framing}</Row>}
                  <Row term="Edition">One of a kind, original</Row>
                  <Row term="From">Directly from the artist's studio</Row>
                  {site.certificateOfAuthenticity && <Row term="Certificate">Signed certificate of authenticity included</Row>}
                  {art.instagram_url && (
                    <Row term="Instagram">
                      <a href={art.instagram_url} target="_blank" rel="noopener noreferrer" className="link-quiet">
                        See this work on Instagram
                      </a>
                    </Row>
                  )}
                </dl>

                <div className="mt-10 space-y-3 text-[0.95rem] text-foreground/80 max-w-[60ch]">
                  <h2 className="font-display text-2xl text-foreground">Delivery and payment</h2>
                  <p>{site.delivery}</p>
                  {site.returns && <p>{site.returns}</p>}
                </div>

                {art.status === "available" && (
                  <div ref={buyRef} className="mt-12 scroll-mt-24 bg-card p-6 md:p-8">
                    <h2 className="font-display text-3xl">{enquiry ? "Enquire to buy" : "Request to buy"}</h2>
                    {enquiry ? (
                      <div className="mb-5" />
                    ) : (
                      <p className="mt-2 mb-6 text-[0.95rem] text-muted-foreground">
                        Neelu will reply {site.replyTime} to confirm the work and delivery. Nothing is charged now.
                      </p>
                    )}
                    <BuyForm art={art} onSent={() => setSent(true)} />
                  </div>
                )}
              </div>
            </div>

            {related.length > 0 && (
              <section className="mt-24 md:mt-32 pt-12 border-t border-border">
                <h2 className="font-hero text-5xl mb-10">More works</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-14">
                  {related.map((r) => (
                    <ArtCard key={r.id} art={r} />
                  ))}
                </div>
              </section>
            )}

            {art.status === "available" && !sent && !formVisible && (
              <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] bg-background/95 backdrop-blur-sm border-t border-border">
                <div className="container flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="font-display italic truncate">{art.title}</p>
                    <p className="font-display">{formatPrice(art.price)}</p>
                  </div>
                  <button onClick={toBuy} className="btn-ink shrink-0 px-5">
                    {enquiry ? "Enquire" : "Request to buy"}
                  </button>
                </div>
              </div>
            )}

            {viewing && <Lightbox src={art.image_url} alt={art.title} caption={[art.title, art.year].filter(Boolean).join(", ")} onClose={closeViewer} />}
          </>
        )}
      </main>
      <Footer bottomSpace />
      <CursorLabel />
    </div>
  );
};

export default ArtworkPage;
