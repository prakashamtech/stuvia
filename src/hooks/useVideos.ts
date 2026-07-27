import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { searchCombinedVideos, getPopularVideos } from "@/services/media";

interface UseVideosOptions {
  query?: string;
  page?: number;
  perPage?: number;
  enabled?: boolean;
}

export const useVideos = ({ query = "", page = 1, perPage = 20, enabled = true }: UseVideosOptions = {}) => {
  return useQuery({
    queryKey: ["videos", query, page, perPage],
    queryFn: () => searchCombinedVideos(query, page, perPage),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const usePopularVideos = (page: number = 1, perPage: number = 20) => {
  return useQuery({
    queryKey: ["popular-videos", page, perPage],
    queryFn: () => getPopularVideos(page, perPage),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
  });
};

export const useInfiniteVideos = (query: string = "", perPage: number = 20) => {
  return useInfiniteQuery({
    queryKey: ["infinite-videos", query, perPage],
    queryFn: ({ pageParam = 1 }) => searchCombinedVideos(query, pageParam as number, perPage),
    getNextPageParam: (lastPage: any, allPages: any) => {
      const hasMore = lastPage.videos.length > 0;
      return hasMore ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};
