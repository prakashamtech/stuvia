import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { searchTemplates, getTrendingTemplates, GitHubTemplate } from "@/services/github";

interface UseTemplatesOptions {
  query?: string;
  page?: number;
  enabled?: boolean;
}

export const useTemplates = ({ query = "template", page = 1, enabled = true }: UseTemplatesOptions = {}) => {
  return useQuery({
    queryKey: ["templates", query, page],
    queryFn: () => searchTemplates(query, page),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useTrendingTemplates = (page: number = 1) => {
  return useQuery({
    queryKey: ["trending-templates", page],
    queryFn: () => getTrendingTemplates(page),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
  });
};

export const useInfiniteTemplates = (query: string = "template") => {
  return useInfiniteQuery({
    queryKey: ["infinite-templates", query],
    queryFn: ({ pageParam = 1 }) => searchTemplates(query, pageParam as number),
    getNextPageParam: (lastPage: any, allPages: any) => {
      const hasMore = lastPage.items.length > 0;
      return hasMore ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};
