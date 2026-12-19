import { RevealHeading } from "@/components/Reveal";
// A real sequence, so numbered.
const steps = [
  ["Choose a work", "Open any available piece to see its size, medium and price."],
  ["Send a request", "Leave your name and number, or message her on WhatsApp. Nothing is charged at this point."],
  ["Talk to Neelu", "She confirms the work, delivery and any framing with you directly."],
  ["Pay and receive", "Pay by UPI once you have agreed. The original is packed by hand and sent to you."],
];

const HowToBuy = () => (
  <section id="buying" className="py-20 md:py-28 border-t border-border scroll-mt-16">
    <div className="container grid md:grid-cols-12 gap-12 md:gap-10">
      <div className="md:col-span-4">
        <RevealHeading className="font-hero text-5xl md:text-6xl" lines={["Buying a work"]} />
        <p className="mt-6 font-body text-lg text-foreground/80 max-w-sm">
          Every piece is an original, sold directly by the artist. There is no checkout to rush through.
        </p>
      </div>
      <ol className="md:col-span-7 md:col-start-6 divide-y divide-border border-y border-border">
        {steps.map(([title, text], i) => (
          <li key={title} className="grid grid-cols-[3rem_1fr] gap-4 py-7">
            <span className="font-display text-xl text-muted-foreground tabular-nums">{i + 1}</span>
            <div>
              <h3 className="font-display text-2xl">{title}</h3>
              <p className="mt-1.5 font-body text-base text-foreground/75">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default HowToBuy;
