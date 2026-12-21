import Navbar from "@/components/Navbar";
import CursorLabel from "@/components/CursorLabel";
import HeroSection from "@/components/HeroSection";
import HeroFade from "@/components/HeroFade";
import StatementSection from "@/components/StatementSection";
import FlyScene from "@/components/film/FlyScene";
import CanvasScene from "@/components/film/CanvasScene";
import { useReducedMotion } from "@/lib/motion";
import VoyageSection from "@/components/VoyageSection";
import PortfolioGallery from "@/components/PortfolioGallery";
import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import HowToBuy from "@/components/HowToBuy";
import InstagramSection from "@/components/InstagramSection";
import CVSection from "@/components/CVSection";
import WhatsAppButton from "@/components/WhatsAppButton";
import { useEffect } from "react";
import { useArtworks } from "@/hooks/use-artworks";

const Index = () => {
  // Coming back from an artwork page via "/#works": scroll to that section, and again
  // once the works have loaded (the gallery room above it only gets its height then).
  const { isSuccess } = useArtworks();
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!window.location.hash) return;
    let id = "";
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return;
    }
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), isSuccess ? 120 : 50);
    return () => window.clearTimeout(t);
  }, [isSuccess]);

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:bg-background focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <HeroFade />
        <StatementSection />
        <HeroSection withName={false} />
        <VoyageSection />
        {!reduced && <FlyScene />}
        <PortfolioGallery />
        {!reduced && <CanvasScene />}
        <AboutSection />
        <CVSection />
        <InstagramSection />
        <HowToBuy />
        <ContactSection />
      </main>
      <Footer />
      <WhatsAppButton />
      <CursorLabel />
    </div>
  );
};

export default Index;
