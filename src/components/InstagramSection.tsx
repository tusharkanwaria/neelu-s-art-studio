import { useInstagram } from "@/hooks/use-instagram";
import { site } from "@/config/site";

const firstLine = (s: string) => s.split("\n")[0].slice(0, 120);

// Her latest Instagram posts. Hidden completely until Instagram is connected.
const InstagramSection = () => {
  const { data } = useInstagram();
  const items = (data?.items ?? []).slice(0, 6);
  const username = data?.username || site.instagram;
  if (!data?.connected || items.length === 0 || !username) return null;

  return (
    <section id="instagram" className="py-20 md:py-28 border-t border-border scroll-mt-16">
      <div className="container">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-14">
          <div>
            <h2 className="font-hero text-5xl md:text-6xl">From the studio</h2>
            <p className="mt-4 font-body text-lg text-foreground/80 max-w-md">
              Works in progress and new pieces, as Neelu shares them on Instagram.
            </p>
          </div>
          <a
            href={`https://instagram.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-line self-start md:self-auto"
          >
            Follow @{username}
          </a>
        </div>

        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
          {items.map((p) => (
            <li key={p.id}>
              <a
                href={p.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="group block relative aspect-square overflow-hidden bg-secondary"
                aria-label={p.caption ? `Instagram post: ${firstLine(p.caption)}` : "Instagram post"}
              >
                <img
                  src={p.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                {p.type === "VIDEO" && (
                  <span className="absolute top-2 right-2 bg-foreground/70 text-background font-body text-xs px-1.5 py-0.5">
                    Video
                  </span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default InstagramSection;
