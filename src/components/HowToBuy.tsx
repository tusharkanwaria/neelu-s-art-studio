import { Image, Send, IndianRupee, Truck } from "lucide-react";

const steps = [
  { icon: Image, title: "Choose", text: "Pick an available artwork from the collection." },
  { icon: Send, title: "Request", text: "Tap “Request to buy” and leave your name and number. No payment needed yet." },
  { icon: IndianRupee, title: "Pay", text: "Neelu confirms with you personally. Pay safely by UPI." },
  { icon: Truck, title: "Receive", text: "Your original artwork is packed with care and delivered." },
];

const HowToBuy = () => (
  <section id="buy" className="py-16 md:py-20 bg-secondary/30">
    <div className="container mx-auto px-4">
      <div className="text-center mb-10">
        <p className="font-body text-sm uppercase tracking-[0.3em] text-muted-foreground mb-2">Collect</p>
        <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground">How to Buy</h2>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 max-w-5xl mx-auto">
        {steps.map((s, i) => (
          <div key={s.title} className="gallery-stat-card">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-body font-semibold">
                {i + 1}
              </span>
              <s.icon size={20} className="text-primary" />
            </div>
            <p className="font-display text-lg font-semibold">{s.title}</p>
            <p className="font-body text-sm text-muted-foreground mt-1">{s.text}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HowToBuy;
