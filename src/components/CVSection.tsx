import { useState, type CSSProperties } from "react";
import Reveal, { RevealHeading } from "@/components/Reveal";
import { homeHref } from "@/lib/paths";

// From Neelu's CV (public/neelu-kanwaria-cv.pdf). Edit here when she adds more.
const exhibitions: [string, string][] = [
  ["2023", "Group exhibition of Rajasthan artists, Hawa Mahal, Jaipur (Rajasthan Lalit Kala Academy and the Department of Archaeology and Museums)"],
  ["2023", "International women's art exhibition of paintings and prints, Museum of Kangra Art, Dharamshala"],
  ["2023", "Women's Art Aura, fifth painting exhibition, Ravindra Manch, Jaipur"],
  ["2023", "Nazar photo exhibition for Jaipur Foundation Day, ITC Rajputana"],
  ["2022", "Annual photo exhibition, Jaipur Photographers' Club"],
  ["2019", "85th All India Exhibition, Indian Academy of Fine Arts, Amritsar"],
  ["2018", "International group exhibition, Jakarta, Indonesia"],
  ["2017", "All India Group Show, Nepal Art Council, Kathmandu"],
];

const awards = [
  "Women's Excellence Achievement Award, Spandan National Exhibition, Jawahar Kala Kendra",
  "Rashtriya Kala Ratn Award, Tonk",
  "Awarded at the Rajasthan Lalit Kala Akademi Annual Art Exhibition",
  "Best Display, Kala Mela, Rajasthan Lalit Kala Akademi",
  "We The Women of Rajasthan Award, Indian Council for UN Relations",
  "Jaipur Pride Award and City Icon Award",
  "National Cultural Award",
  "Rajasthan Women Achievements Award, Nav Jagrati Sansthan",
  "Women of Future Award",
];

const workshops = [
  "National contemporary miniature painting camp, Kalavritt (2021)",
  "Art camp Srashti, Jawahar Kala Kendra and Art & Culture Rajasthan (2021)",
  "Art camp at Jaigarh Fort during Jaipur by Night (2020)",
  "Art camp by Srashti Kutumb, directed by Nathulal ji (2018)",
  "Art camps at Rajasthan Lalit Kala Akademi, Kalaneri and Jairangam",
  "Art demonstration at Clarks Amer on World Environment Day (2023)",
  "Workshops for students at Anandi Lal Poddar School for the deaf",
  "Mandana and art workshops for children in Jaipur's slum communities",
  "Official participant in a Guinness World Records group art activity",
];

const education = [
  ["1999", "Four-year diploma in painting (equivalent to BFA), Rajasthan School of Art, Jaipur"],
  ["", "M.A. in Political Science, Economics, and Drawing & Painting, University of Rajasthan"],
  ["", "B.Ed., University of Rajasthan"],
];

const List = ({ items }: { items: string[] }) => (
  <ul className="divide-y divide-border border-y border-border">
    {items.map((t) => (
      <li key={t} className="py-3.5 font-body text-[0.95rem] leading-relaxed text-foreground/85">
        {t}
      </li>
    ))}
  </ul>
);

const CVSection = () => {
  const [all, setAll] = useState(false);
  const shown = all ? exhibitions : exhibitions.slice(0, 5);

  return (
    <section id="cv" className="py-20 md:py-28 border-t border-border scroll-mt-16">
      <div className="container grid md:grid-cols-12 gap-12 md:gap-10">
        <div className="md:col-span-4">
          <RevealHeading className="font-hero text-5xl md:text-6xl" lines={["Exhibitions", "and awards"]} />
          <p className="mt-6 font-body text-lg text-foreground/80 max-w-sm">
            A selection from more than two decades of exhibiting, teaching and community work.
          </p>
          <a href={homeHref("neelu-kanwaria-cv.pdf")} target="_blank" rel="noopener noreferrer" className="btn-line mt-8">
            Download full CV (PDF)
          </a>
        </div>

        <div className="md:col-span-7 md:col-start-6 space-y-14">
          <div>
            <h3 className="font-display text-2xl mb-4">Selected exhibitions</h3>
            <Reveal as="ol" variant="stagger" className="divide-y divide-border border-y border-border">
              {shown.map(([year, text], i) => (
                <li
                  key={text}
                  style={{ "--i": Math.min(i, 12) } as CSSProperties}
                  className="grid grid-cols-[3.5rem_1fr] gap-4 py-3.5 font-body text-[0.95rem] leading-relaxed"
                >
                  <span className="text-muted-foreground tabular-nums">{year}</span>
                  <span className="text-foreground/85">{text}</span>
                </li>
              ))}
            </Reveal>
            {!all && (
              <button onClick={() => setAll(true)} className="mt-4 py-2 font-body text-[0.95rem] link-quiet">
                Show all {exhibitions.length} exhibitions
              </button>
            )}
          </div>

          <div>
            <h3 className="font-display text-2xl mb-4">Awards and honours</h3>
            <List items={awards} />
          </div>

          <div className="grid lg:grid-cols-2 gap-14 lg:gap-10">
            <div>
              <h3 className="font-display text-2xl mb-4">Camps and workshops</h3>
              <List items={workshops} />
            </div>
            <div>
              <h3 className="font-display text-2xl mb-4">Education</h3>
              <ol className="divide-y divide-border border-y border-border">
                {education.map(([year, text]) => (
                  <li key={text} className="py-3.5 font-body text-[0.95rem] leading-relaxed text-foreground/85">
                    {year && <span className="text-muted-foreground tabular-nums mr-2">{year}</span>}
                    {text}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CVSection;
