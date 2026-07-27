import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { searchCombinedImages, getPopularImages } from "@/services/media";

interface UseImagesOptions {
  query?: string;
  page?: number;
  perPage?: number;
  enabled?: boolean;
}

export const useImages = ({ query = "", page = 1, perPage = 20, enabled = true }: UseImagesOptions = {}) => {
  return useQuery({
    queryKey: ["images", query, page, perPage],
    queryFn: () => searchCombinedImages(query, page, perPage),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const usePopularImages = (page: number = 1, perPage: number = 20) => {
  return useQuery({
    queryKey: ["popular-images", page, perPage],
    queryFn: () => getPopularImages(page, perPage),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
  });
};

export const useInfiniteImages = (query: string = "", perPage: number = 20) => {
  return useInfiniteQuery({
    queryKey: ["infinite-images", query, perPage],
    queryFn: ({ pageParam = 1 }) => searchCombinedImages(query, pageParam as number, perPage),
    getNextPageParam: (lastPage: any, allPages: any) => {
      const hasMore = lastPage.photos.length > 0;
      return hasMore ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};
