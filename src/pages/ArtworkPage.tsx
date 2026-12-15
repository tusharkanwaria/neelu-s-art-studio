import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2, MessageCircle, Share2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BuyForm from "@/components/BuyForm";
import WhatsAppButton from "@/components/WhatsAppButton";
import { fetchArtwork, formatPrice, statusLabel } from "@/lib/artworks";
import { whatsappLink } from "@/config/site";

const badge = { available: "gallery-badge-available", reserved: "gallery-badge-reserved", sold: "gallery-badge-sold" };

const ArtworkPage = () => {
  const { id = "" } = useParams();
  const { data: art, isLoading } = useQuery({ queryKey: ["artwork", id], queryFn: () => fetchArtwork(id) });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (art) document.title = `${art.title} | Neelu Kanwaria`;
    window.scrollTo(0, 0);
    return () => {
      document.title = "Neelu Kanwaria | Fine Art Portfolio";
    };
  }, [art]);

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
      /* user cancelled */
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <Link to="/#portfolio" className="inline-flex items-center gap-2 font-body text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft size={16} /> Back to collection
        </Link>

        {isLoading && <Loader2 className="mx-auto animate-spin text-muted-foreground" />}
        {!isLoading && !art && (
          <p className="font-body text-center text-muted-foreground py-20">This artwork could not be found.</p>
        )}

        {art && (
          <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-start">
            <a href={art.image_url} target="_blank" rel="noopener noreferrer" className="lg:col-span-3 block rounded-2xl overflow-hidden bg-secondary/50">
              <img src={art.image_url} alt={art.title} className="w-full max-h-[80vh] object-contain" />
            </a>

            <div className="lg:col-span-2 space-y-6">
              <div className="space-y-2">
                <span className={badge[art.status]}>{statusLabel[art.status]}</span>
                <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">{art.title}</h1>
                <p className="font-display text-2xl text-primary">{art.status === "sold" ? "Sold" : formatPrice(art.price)}</p>
              </div>

              <dl className="grid grid-cols-2 gap-4 font-body text-sm">
                {art.medium && (
                  <div>
                    <dt className="text-muted-foreground">Medium</dt>
                    <dd className="font-medium">{art.medium}</dd>
                  </div>
                )}
                {art.size && (
                  <div>
                    <dt className="text-muted-foreground">Size</dt>
                    <dd className="font-medium">{art.size}</dd>
                  </div>
                )}
              </dl>

              {art.description && <p className="font-body text-muted-foreground leading-relaxed whitespace-pre-line">{art.description}</p>}

              {art.status === "available" && (
                <div className="rounded-2xl border border-border p-5 bg-card">
                  <BuyForm art={art} />
                </div>
              )}
              {art.status === "reserved" && (
                <p className="font-body text-sm text-muted-foreground">This piece is reserved for a buyer. Message Neelu to join the waiting list.</p>
              )}
              {art.status === "sold" && (
                <p className="font-body text-sm text-muted-foreground">This piece has found a home. Neelu accepts commissions for similar work.</p>
              )}

              <div className="flex gap-3">
                <a
                  href={whatsappLink(`Hello, I am interested in "${art.title}". ${window.location.href}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-full border border-border font-body text-sm font-medium hover:bg-secondary"
                >
                  <MessageCircle size={16} /> Ask on WhatsApp
                </a>
                <button
                  onClick={share}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-border font-body text-sm font-medium hover:bg-secondary"
                >
                  <Share2 size={16} /> {copied ? "Link copied" : "Share"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default ArtworkPage;
