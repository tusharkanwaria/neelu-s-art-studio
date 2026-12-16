import { useQuery } from "@tanstack/react-query";
import { fetchInstagramFeed } from "@/lib/artworks";

export const useInstagram = () =>
  useQuery({ queryKey: ["instagram"], queryFn: fetchInstagramFeed, staleTime: 5 * 60_000, retry: false });
