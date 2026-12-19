import { RevealHeading } from "@/components/Reveal";
import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useInstagram } from "@/hooks/use-instagram";
import { site } from "@/config/site";
import type { InstagramPost } from "@/lib/artworks";

const firstLine = (s: string) => s.split("\n")[0].slice(0, 120);
type Tab = "latest" | "loved";

// Her Instagram as a swipeable carousel: latest posts, or most-liked.
// Until the Instagram connection is switched on, it shows a simple follow link.
const InstagramSection = () => {
  const { data } = useInstagram();
  const [tab, setTab] = useState<Tab>("latest");
  const rail = useRef<HTMLUListElement>(null);
  const username = data?.username || site.instagram;

  const posts = useMemo(() => {
    const all = data?.items ?? [];
    const list: InstagramPost[] = tab === "loved" ? [...all].sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0)) : all;
    return list.slice(0, 12);
  }, [data, tab]);

  if (!username) return null;
  const connected = Boolean(data?.connected && posts.length);

  const scroll = (dir: 1 | -1) => {
    const el = rail.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <section id="instagram" className={`${connected ? "py-20 md:py-28" : "py-14 md:py-20"} border-t border-border scroll-mt-16`}>
      <div className="container">
        <div className={`flex flex-col md:flex-row md:items-end md:justify-between gap-6 ${connected ? "mb-8 md:mb-12" : ""}`}>
          <div>
            <RevealHeading className="font-hero text-5xl md:text-6xl" lines={["From the studio"]} />
            <p className="mt-4 font-body text-lg text-foreground/80 max-w-md">
              Works in progress and new pieces, as Neelu shares them on Instagram.
            </p>
          </div>
          <a href={`https://instagram.com/${username}`} target="_blank" rel="noopener noreferrer" className="btn-line self-start md:self-auto">
            Follow @{username}
          </a>
        </div>

        {connected && (
          <>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex gap-6" role="tablist" aria-label="Instagram posts">
                {(
                  [
                    ["latest", "Latest"],
                    ["loved", "Most loved"],
                  ] as const
                ).map(([t, label]) => (
                  <button
                    key={t}
                    role="tab"
                    aria-selected={tab === t}
                    onClick={() => {
                      setTab(t);
                      rail.current?.scrollTo({ left: 0 });
                    }}
                    className={`py-2.5 font-body text-[0.95rem] border-b transition-colors ${
                      tab === t ? "text-foreground border-foreground" : "text-muted-foreground border-transparent hover:text-foreground"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="hidden sm:flex gap-2">
                <button onClick={() => scroll(-1)} aria-label="Previous posts" className="w-11 h-11 flex items-center justify-center border border-foreground/30 hover:border-foreground">
                  <ChevronLeft size={20} strokeWidth={1.5} />
                </button>
                <button onClick={() => scroll(1)} aria-label="More posts" className="w-11 h-11 flex items-center justify-center border border-foreground/30 hover:border-foreground">
                  <ChevronRight size={20} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <ul
              ref={rail}
              className="flex gap-3 md:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth -mx-5 px-5 md:mx-0 md:px-0 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") scroll(1);
                if (e.key === "ArrowLeft") scroll(-1);
              }}
            >
              {posts.map((p) => (
                <li key={p.id} className="snap-start shrink-0 w-[72%] sm:w-[40%] lg:w-[23.5%] min-w-0">
                  <a
                    href={p.permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block"
                    aria-label={p.caption ? `Instagram post: ${firstLine(p.caption)}` : "Instagram post"}
                  >
                    <div className="relative aspect-square overflow-hidden bg-secondary">
                      <img
                        src={p.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      {p.type === "VIDEO" && (
                        <span className="absolute top-2 right-2 bg-foreground/70 text-background font-body text-xs px-1.5 py-0.5">Video</span>
                      )}
                    </div>
                    <p className="mt-2.5 font-body text-sm text-foreground/80 line-clamp-2 min-h-[2.5rem]">
                      {p.caption ? firstLine(p.caption) : "\u00a0"}
                    </p>
                    {typeof p.likes === "number" && p.likes > 0 && (
                      <p className="font-body text-xs text-muted-foreground mt-0.5">
                        {p.likes.toLocaleString("en-IN")} likes
                      </p>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
};

export default InstagramSection;
