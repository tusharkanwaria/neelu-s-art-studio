import { useState, type CSSProperties } from "react";
import Reveal, { RevealHeading } from "@/components/Reveal";
import { homeHref } from "@/lib/paths";
import exhibit2 from "@/assets/exhibitions/at-exhibition-2.jpg";
import exhibit3 from "@/assets/exhibitions/at-exhibition-3.jpg";
import exhibitWall from "@/assets/exhibitions/exhibition-wall.jpg";

// From Neelu's one-page resume (public/neelu-kanwaria-cv.pdf, also the download).
// Newest first where it gives a year; "" means none given. Edit here when she adds more.

type Row = [string, string];

const exhibitions: Row[] = [
  ["2023", "Nazar photo exhibition on Jaipur Foundation Day, ITC Rajputana Sheraton"],
  ["2023", "Group exhibition of Rajasthan artists by Rajasthan Lalit Kala Academy and the Archaeology and Museum Department of Rajasthan, Hawa Mahal, Jaipur"],
  ["2023", "International women's art exhibition of paintings and prints, Museum of Kangra Art, Dharamshala, Himachal Pradesh"],
  ["2023", "Women's Art Aura, fifth painting exhibition by Vinita Arts and Art Toons, Ravindra Manch, Jaipur"],
  ["2022", "Annual photo exhibition, Jaipur Photographers' Club"],
  ["2019", "85th All India Exhibition, Indian Academy of Fine Art, Amritsar"],
  ["2018", "International group exhibition, Jakarta, Indonesia"],
  ["2017", "All India Group Show, Nepal Art Council"],
];

const awards: Row[] = [
  ["", "Awarded by the Indian Council for UN Relations on Women's Day at Fairmont; We the Women of Rajasthan Award, presented by actor Sonu Sood at The Lalit"],
  ["", "Jaipur Pride Award; National Cultural Award; Women Achievers Award by Arya Group of Colleges; awarded by Jaipur Photographers' Club in a photography competition; awarded by Vinita Arts and Art Toons at the Rabindranath Tagore ceremony, Jawahar Kala Kendra"],
  ["", "Women of Future Award; Rashtriya Kala Ratn Award, Tonk; awarded at the Hindu Adhyatmik Seva Mela"],
  ["", "Rajasthan Women Achievements Award by Nav Jagrati Sansthan; Nari Tujhe Salaam by Tamanna Udan Ki"],
  ["", "Spandan National Exhibition, Jawahar Kala Kendra; Women's Excellence Achievement Award; City Icon Award; awarded by Abhinav Rajasthan"],
  ["", "Poster painting competition by Rajasthan University Women's Association; awarded by Kalaneri Fine Art Academy; Best Display at Kala Mela, Rajasthan Lalit Kala Academy; 16th Kala Mela, Rajasthan Lalit Kala Academy"],
  ["", "Awarded at the Rajasthan Lalit Kala Academy Annual Art Exhibition by Rajasthan School of Art, and at the Jaipur Festival (Nagar Nigam)"],
  ["", "Youth Festivals, University of Rajasthan; All India Women Integration Camp, Bathinda, Punjab; painting competition by Maharani College"],
];

const camps: Row[] = [
  ["2023", "Art demonstration at Clarks Amer on World Environment Day, by the Rajasthan Environment and Energy Conservation Centre"],
  ["2021", "National contemporary miniature painting camp by Kalavritt"],
  ["2021", "Art camp Srashti, by Jawahar Kala Kendra and Art and Culture Rajasthan"],
  ["2020", "One-day art camp at Jaigarh Fort, Jaipur, during the Jaipur by Night event"],
  ["2018", "Art camp by Srashti Kutumb, directed by the eminent artist Nathulal ji"],
  ["", "Official participant in a group art activity that holds a Guinness World Records title"],
  ["", "Workshop for disabled students at Anandi Lal Poddar Deaf and Dumb School"],
  ["", "Art camp at Rajasthan Lalit Kala Academy"],
  ["", "Art camps at Kalaneri and at Jairangam"],
  ["", "Mandana workshop for the Triveni Nagar slum area"],
  ["", "Many workshops for children from poor and slum areas"],
];

const education: Row[] = [
  ["1999", "Four-year diploma in Painting, equivalent to BFA, Rajasthan School of Art"],
  ["", "M.A. in Political Science, Economics, and Drawing and Painting; B.Ed., University of Rajasthan"],
];

const photos = [
  { src: exhibit2, alt: "Neelu Kanwaria with two of her paintings at an exhibition" },
  { src: exhibit3, alt: "Neelu Kanwaria with a painting on an easel at an exhibition" },
  { src: exhibitWall, alt: "A wall of her framed works at an exhibition" },
];

/** A year-and-text list; long ones open fully on request. */
const Rows = ({ rows, first = rows.length, noun = "" }: { rows: Row[]; first?: number; noun?: string }) => {
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, first);
  const dated = rows.some(([y]) => y);
  return (
    <>
      <Reveal as="ol" variant="stagger" className="divide-y divide-border border-y border-border">
        {shown.map(([year, text], i) => (
          <li
            key={`${year}-${text}`}
            style={{ "--i": Math.min(i, 12) } as CSSProperties}
            className={`grid ${dated ? "grid-cols-[4.5rem_1fr] gap-4" : "grid-cols-1"} py-3.5 font-body text-[0.95rem] leading-relaxed`}
          >
            {dated && <span className="text-muted-foreground tabular-nums">{year}</span>}
            <span className="text-foreground/85">{text}</span>
          </li>
        ))}
      </Reveal>
      {shown.length < rows.length && (
        <button onClick={() => setAll(true)} className="mt-4 py-2 font-body text-[0.95rem] link-quiet">
          Show all {rows.length} {noun}
        </button>
      )}
    </>
  );
};

const CVSection = () => (
  <section id="cv" className="py-20 md:py-28 border-t border-border scroll-mt-16">
    <div className="container grid md:grid-cols-12 gap-12 md:gap-10">
      <div className="md:col-span-4">
        <div className="md:sticky md:top-28">
          <RevealHeading className="font-hero text-5xl md:text-6xl" lines={["Exhibitions", "and awards"]} />
          <p className="mt-6 font-body text-lg text-foreground/80 max-w-sm">
            Exhibitions, awards, art camps and community workshops, from her training at the Rajasthan School of Art to today.
          </p>
          <a href={homeHref("neelu-kanwaria-cv.pdf")} target="_blank" rel="noopener noreferrer" className="btn-line mt-8">
            Download full CV (PDF)
          </a>
        </div>
      </div>

      <div className="md:col-span-7 md:col-start-6 space-y-14">
        {/* Her at exhibitions: two portraits, then a wall of framed works */}
        <div className="grid grid-cols-2 gap-2 md:gap-4">
          {photos.map((p, i) => (
            <Reveal key={p.src} variant="mask" delay={i * 120} as="figure" className={i === 2 ? "col-span-2" : ""}>
              <img
                src={p.src}
                alt={p.alt}
                loading="lazy"
                decoding="async"
                className={`w-full object-cover ${i === 2 ? "aspect-[16/9]" : "aspect-[3/4] object-[50%_30%]"}`}
              />
            </Reveal>
          ))}
        </div>

        <div>
          <h3 className="font-display text-2xl mb-4">Exhibitions</h3>
          <Rows rows={exhibitions} />
        </div>

        <div>
          <h3 className="font-display text-2xl mb-4">Awards and honours</h3>
          <Rows rows={awards} />
        </div>

        <div>
          <h3 className="font-display text-2xl mb-4">Art camps and workshops</h3>
          <Rows rows={camps} />
        </div>

        <div>
          <h3 className="font-display text-2xl mb-4">Education</h3>
          <Rows rows={education} />
        </div>
      </div>
    </div>
  </section>
);

export default CVSection;
