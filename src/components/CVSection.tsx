import { useState, type CSSProperties } from "react";
import Reveal, { RevealHeading } from "@/components/Reveal";
import { homeHref } from "@/lib/paths";
import exhibit2 from "@/assets/exhibitions/at-exhibition-2.jpg";
import exhibit3 from "@/assets/exhibitions/at-exhibition-3.jpg";
import exhibitWall from "@/assets/exhibitions/exhibition-wall.jpg";

// From Neelu's two CVs: the one-page resume (public/neelu-kanwaria-cv.pdf, the download)
// and her longer CV with every entry, spelling tidied. Newest first. "" means no year
// was given. Edit here when she adds more.

type Row = [string, string];

const exhibitions: Row[] = [
  ["2026", "Group exhibition at Hawa Mahal, Jaipur"],
  ["2026", "Group exhibition by Srishti Art Group, Jawahar Kala Kendra, Jaipur"],
  ["2026", "Lok Kala Sangam, by Jawahar Kala Kendra and Sanskar Bharati"],
  ["2025", "Kala Mela, Rajasthan Lalit Kala Akademi"],
  ["2025", "Group exhibition by Srishti Art Group, Jawahar Kala Kendra, Jaipur"],
  ["2025", "Group exhibition at Pink Fest, Rajasthan International Centre, Jaipur"],
  ["2024", "Painting exhibition, Jaipur Kala Mahotsav, Rajasthan International Centre"],
  ["2024", "Black and white painting exhibition, Museum of Kangra Art, Dharamshala"],
  ["2023", "Nazar photo exhibition for Jaipur Foundation Day, ITC Rajputana Sheraton"],
  ["2023", "Group exhibition of Rajasthan artists by Rajasthan Lalit Kala Akademi and the Department of Archaeology and Museums, Rajasthan, at Hawa Mahal, Jaipur"],
  ["2023", "International women's exhibition of paintings and prints, Museum of Kangra Art, Dharamshala, Himachal Pradesh"],
  ["2023", "Women's Art Aura, fifth painting exhibition by Vinita Arts and Art Toons, Ravindra Manch, Jaipur"],
  ["2023", "Art exhibition at the Women Mentoring Summit, ARCH College of Design and Business"],
  ["2023", "Group exhibition by ICA Art Gallery, Jawahar Kala Kendra, Jaipur"],
  ["2023", "The January Show, group exhibition, ICA Art Gallery"],
  ["2022", "Annual photo exhibition, Jaipur Photographers' Club"],
  ["2022", "Group art exhibition by ICA Art Gallery, Jawahar Kala Kendra"],
  ["2022", "Annual art exhibition of Srishti Art Group"],
  ["2022", "Jaipur Heritage photo and painting exhibition, Rajputana Sheraton"],
  ["2022", "One-day art exhibition, Entice Jewellery showroom, Jaipur"],
  ["2022", "Aheli, a group show of paintings, Kalaneri Art Gallery"],
  ["2022", "Pink Fest art exhibition, Jawahar Kala Kendra"],
  ["2022", "Group exhibition"],
  ["2020", "Rajasthan Great Contemporary Art Exhibition, Jawahar Kala Kendra"],
  ["2020", "Fifth annual art exhibition, Eastern Foundation of Art and Culture"],
  ["2019", "85th All India Exhibition, Indian Academy of Fine Arts, Amritsar"],
  ["2019", "Rang Sutra art exhibition, ICA Art Gallery"],
  ["2019", "Black and white international group exhibition, Pathankot"],
  ["2019", "TRI Arts international group exhibition, Jawahar Kala Kendra"],
  ["2018", "Solo exhibition at Art Fiesta, Jawahar Kala Kendra"],
  ["2018", "Solo exhibition at Jaipur Kala Mahotsav, Jawahar Kala Kendra"],
  ["2018", "International group exhibition, Jakarta, Indonesia"],
  ["2018", "Annual art exhibition, Rajasthan Lalit Kala Akademi"],
  ["2018", "Group exhibition, Rajasthan Lalit Kala Akademi"],
  ["2018", "Group show at Kala Mela, Rajasthan Lalit Kala Akademi"],
  ["2018", "Group exhibition by Srishti Art Group"],
  ["2018", "Group exhibition, Dharohar"],
  ["2017", "All India Group Show, Nepal Art Council"],
  ["2017", "All India Group Show, Hyderabad"],
  ["2017", "All India Group Show, Jawahar Kala Kendra"],
  ["2017", "All India Group Show, ICA Art Gallery"],
  ["2017", "All India Group Show, Gandhi Art Gallery"],
  ["2017", "FINTAX National Art Exhibition"],
  ["2017", "Painting displayed at Jairangam Festival"],
  ["2016", "Painting displayed at Jaipur Art Summit"],
  ["2016", "All India Group Show, Shimla"],
  ["2015", "Group show at Kalaneri, Jaipur"],
  ["2015", "Group show with Srishti Kutumb"],
  ["2014", "All India Art Exhibition by Spandan, Jawahar Kala Kendra"],
  ["2012", "All India Group Show by Wisdom Art Society"],
  ["2011–12", "Rajasthan School of Art Alumni Exhibition"],
  ["1999", "12th All India Art Contest, SCZCC, Nagpur"],
  ["1996–99", "Annual Art Exhibition, Rajasthan School of Art"],
  ["", "Kala Mela by Rajasthan Lalit Kala Akademi: 6th, 7th, 8th and 14th to 23rd editions"],
  ["", "Group show at Kalaneri"],
];

const awards: Row[] = [
  ["2025", "Naaritve Artist of the Year Award"],
  ["2024", "Awarded by Trinetra Ganesh Trust, Sawai Madhopur"],
  ["2023", "We the Women of Rajasthan Award, presented by actor Sonu Sood at The Lalit"],
  ["2023", "Awarded by the Indian Council for UN Relations on Women's Day, Fairmont"],
  ["2022", "Awarded by Vinita Arts and Art Toons at the Rabindranath Tagore birth anniversary celebration, Jawahar Kala Kendra"],
  ["2021", "Women Achievers Award, Arya Group of Colleges"],
  ["2021", "Awarded by Jaipur Photographers' Club in a photography competition"],
  ["2020", "9th Kurja Award, Beti Foundation"],
  ["2018", "Ideal Women Achievement Award, Jaagruk Janta Media"],
  ["2018", "Felicitated by Vinita Arts at Jawahar Kala Kendra"],
  ["2018", "Jaipur Pride Award"],
  ["2018", "National Cultural Award"],
  ["2018", "Most Successful Entrepreneur Award"],
  ["2017", "Rashtriya Kala Ratn Award, Tonk"],
  ["2017", "Women of Future Award"],
  ["2017", "Nari Tujhe Salaam award, Tamanna Udan Ki"],
  ["2017", "Felicitated by Spandan International"],
  ["2017", "Awarded at the Hindu Adhyatmik Seva Mela"],
  ["2017", "Felicitated by Jeevan Jagrati Foundation"],
  ["2017", "Felicitated by Akhil Bhartiya Rager Sabha"],
  ["2016", "Women's Excellence Achievement Award"],
  ["2016", "City Icon Award"],
  ["2016", "Awarded by Abhinav Rajasthan"],
  ["2016", "Rajasthan Women Achievements Award, Nav Jagrati Sansthan"],
  ["2016", "Awarded by a social group at a Dandiya Garba Raas event"],
  ["2013", "Awarded at the Spandan National Exhibition, Jawahar Kala Kendra"],
  ["2013", "16th Kala Mela, Rajasthan Lalit Kala Akademi"],
  ["2012", "Best Display at Kala Mela, Rajasthan Lalit Kala Akademi"],
  ["2011", "Awarded by Kalaneri Fine Art Academy"],
  ["2000", "Jaipur Festival (Nagar Nigam), Jaipur"],
  ["2000", "Poster painting competition, Rajasthan University Women's Association"],
  ["1999", "Student Award, Rajasthan Lalit Kala Akademi"],
  ["1999", "Annual Art Exhibition, Rajasthan School of Art"],
  ["1998", "Painting competition organised by Maharani College"],
  ["1996", "All India Women Integration Camp, Bathinda, Punjab"],
  ["1996", "Youth Festival, University of Rajasthan"],
];

const camps: Row[] = [
  ["2026", "Art camp at Panchkula by the Government of Rajasthan"],
  ["2026", "Art camp by Rajasthan Lalit Kala Akademi"],
  ["2025", "Art camp at Panchkula by the Government of Haryana"],
  ["2025", "Art camp at the Surajkund Crafts Mela by the Government of Haryana"],
  ["2024", "Official participant in a group art activity that holds a Guinness World Records title"],
  ["2024", "Painting workshop at Panchkula by the Government of Haryana"],
  ["2024", "Art camp on the theme of Ram by Rajasthan Lalit Kala Akademi and Shubh Vichar Sanstha"],
  ["2024", "Surajkund art camp by the Government of Haryana"],
  ["2024", "Art camp by Trinetra Ganesh Trust, Sawai Madhopur"],
  ["2024", "Art camp by Clarks Amer and the Government of Rajasthan at the World Environment Day summit"],
  ["2024", "Art camp by Rajasthan Lalit Kala Akademi in memory of Surendra Pal Joshi"],
  ["2023", "Mandana workshop for the Triveni Nagar slum area"],
  ["2023", "Art demonstration at Clarks Amer on World Environment Day, by the Rajasthan Environment and Energy Conservation Centre"],
  ["2021", "National contemporary miniature painting camp by Kalavritt"],
  ["2021", "Art camp Srishti, by Jawahar Kala Kendra and Art and Culture Rajasthan"],
  ["2020", "One-day art camp at Jaigarh Fort, Jaipur, at the Jaipur by Night event"],
  ["2018", "Art camp by Srishti Kutumb, directed by the eminent artist Nathulal ji"],
  ["2015", "Art camp by Jairangam"],
  ["2014", "Art camp by Rajasthan Lalit Kala Akademi"],
  ["2014", "Art camp by Kalaneri Fine Art Academy"],
  ["2013", "Workshop for disabled students at Anandi Lal Poddar Deaf and Dumb School"],

  ["", "Rang Malhar art workshops (7th to 14th) by the eminent artist Dr. Vidhyasagar Upadhyay"],
  ["", "Many workshops for children from poor and slum areas"],
];

const jury: Row[] = [
  ["2024", "Jury, art competition, Maharani College"],
  ["2023", "Judge, inter-school painting competition, Bhartiya Vidya Bhavan Vidyashram School"],
  ["2023", "Jury, inter-school poster competition, MGD Girls' School"],
  ["2022", "Inter-school drawing and painting competition, Subodh Public School"],
  ["2021", "Jury, painting competition, St. Angela Sophia School"],
  ["", "Jury, architecture examination, Poornima University"],
  ["", "Jury, poster competition, Jaipur National University"],
  ["", "Jury at Suresh Gyan Vihar"],
  ["", "Jury for many online and offline drawing and painting competitions in schools and NGOs"],
];

const interviews: Row[] = [
  ["2023", "Interview, All India Radio, Akashvani Jaipur"],
  ["2019", "Interview, All India Radio, Akashvani Jaipur"],
  ["2017", "One-hour live interview on DD Rajasthan, national channel programme Dharti Dharari"],
  ["2017", "Interview, Akashvani Jaipur"],
  ["2017", "Interview, Radio City Noida"],
  ["2017", "Interview, Patrika TV"],
];

const education: Row[] = [
  ["2014", "M.A. in Drawing and Painting, University of Rajasthan"],
  ["2011", "B.Ed., University of Rajasthan"],
  ["1999", "Four-year diploma in Painting, equivalent to BFA, Rajasthan School of Art, Jaipur"],
  ["", "M.A. in Political Science and Economics, University of Rajasthan"],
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
  return (
    <>
      <Reveal as="ol" variant="stagger" className="divide-y divide-border border-y border-border">
        {shown.map(([year, text], i) => (
          <li
            key={`${year}-${text}`}
            style={{ "--i": Math.min(i, 12) } as CSSProperties}
            className="grid grid-cols-[4.5rem_1fr] gap-4 py-3.5 font-body text-[0.95rem] leading-relaxed"
          >
            <span className="text-muted-foreground tabular-nums">{year}</span>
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
            Three decades of exhibiting, teaching and community work, from her student shows at the Rajasthan School of Art in 1996 to
            today.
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
          <Rows rows={exhibitions} first={10} noun="exhibitions" />
        </div>

        <div>
          <h3 className="font-display text-2xl mb-4">Awards and honours</h3>
          <Rows rows={awards} first={10} noun="awards and honours" />
        </div>

        <div>
          <h3 className="font-display text-2xl mb-4">Art camps and workshops</h3>
          <Rows rows={camps} first={8} noun="camps and workshops" />
        </div>

        <div className="grid lg:grid-cols-2 gap-14 lg:gap-10">
          <div>
            <h3 className="font-display text-2xl mb-4">Jury and judging</h3>
            <Rows rows={jury} />
          </div>
          <div className="space-y-14">
            <div>
              <h3 className="font-display text-2xl mb-4">Interviews</h3>
              <Rows rows={interviews} />
            </div>
            <div>
              <h3 className="font-display text-2xl mb-4">Education</h3>
              <Rows rows={education} />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default CVSection;
