import { Palette, ShoppingCart, Eye, Award } from "lucide-react";
import { useArtworks } from "@/hooks/use-artworks";

const DashboardStats = () => {
  const { data: artworks = [] } = useArtworks();
  const sold = artworks.filter((a) => a.status === "sold").length;

  const stats = [
    { icon: Palette, label: "Artworks Online", value: String(artworks.length), color: "text-primary" },
    { icon: Eye, label: "Available", value: String(artworks.length - sold), color: "text-gallery-available" },
    { icon: ShoppingCart, label: "Sold", value: String(sold), color: "text-gallery-sold" },
    { icon: Award, label: "Years of Practice", value: "30+", color: "text-gallery-gold" },
  ];

  return (
    <section className="py-16 bg-secondary/50">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className="gallery-stat-card text-center animate-fade-in"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <stat.icon className={`mx-auto mb-3 ${stat.color}`} size={28} />
              <p className="font-display text-3xl md:text-4xl font-bold text-foreground">{stat.value}</p>
              <p className="font-body text-xs md:text-sm text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DashboardStats;
