import { useMemo } from "react";
import { useArtworks } from "@/hooks/use-artworks";
import type { Artwork } from "@/lib/artworks";

/**
 * The film is written around particular paintings. Find them by title in
 * whatever the site currently shows (her bundled works or the database), and
 * fall back to other works if she has renamed or removed one.
 */
export const useFilmWorks = () => {
  const { data: works = [] } = useArtworks();
  return useMemo(() => {
    const used = new Set<string>();
    const pick = (title: string): Artwork | undefined => {
      const key = title.toLowerCase();
      const hit = works.find((w) => w.title.toLowerCase() === key && !used.has(w.id)) ?? works.find((w) => !used.has(w.id));
      if (hit) used.add(hit.id);
      return hit;
    };
    const intro = pick("Head in Red");
    const zoom = pick("Threads");
    const canvas = pick("Fifty-Four Faces");
    return { works, intro, zoom, canvas };
  }, [works]);
};

export const ratio = (a?: Artwork | null) => (a?.image_w && a?.image_h ? a.image_w / a.image_h : 0.75);
