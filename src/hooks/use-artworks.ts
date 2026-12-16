import { useQuery } from "@tanstack/react-query";
import { fetchArtworks } from "@/lib/artworks";

export const useArtworks = () =>
  useQuery({ queryKey: ["artworks"], queryFn: fetchArtworks, staleTime: 30_000 });
