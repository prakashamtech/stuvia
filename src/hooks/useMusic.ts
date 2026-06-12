import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { searchMusic, getPopularMusic, getMusicByGenre, getMusicGenres, JamendoTrack } from "@/services/jamendo";

interface UseMusicOptions {
  query?: string;
  page?: number;
  perPage?: number;
  enabled?: boolean;
}

export const useMusic = ({ query = "", page = 1, perPage = 20, enabled = true }: UseMusicOptions = {}) => {
  return useQuery({
    queryKey: ["music", query, page, perPage],
    queryFn: () => searchMusic(query, page, perPage),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const usePopularMusic = (page: number = 1, perPage: number = 20) => {
  return useQuery({
    queryKey: ["popular-music", page, perPage],
    queryFn: () => getPopularMusic(page, perPage),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
  });
};

export const useMusicByGenre = (genre: string, page: number = 1, perPage: number = 20) => {
  return useQuery({
    queryKey: ["music-by-genre", genre, page, perPage],
    queryFn: () => getMusicByGenre(genre, page, perPage),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
  });
};

export const useInfiniteMusic = (query: string = "", perPage: number = 20) => {
  return useInfiniteQuery({
    queryKey: ["infinite-music", query, perPage],
    queryFn: ({ pageParam = 1 }) => searchMusic(query, pageParam as number, perPage),
    getNextPageParam: (lastPage: any, allPages: any) => {
      const hasMore = lastPage.results.length > 0;
      return hasMore ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export const useMusicGenres = () => {
  return useQuery({
    queryKey: ["music-genres"],
    queryFn: getMusicGenres,
    staleTime: 60 * 60 * 1000, // 1 hour
    gcTime: 2 * 60 * 60 * 1000, // 2 hours
  });
};
