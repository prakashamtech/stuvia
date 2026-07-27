const PEXELS_API_KEY = import.meta.env.VITE_PEXELS_API_KEY || 'your_pexels_api_key';

import type { ContentRating } from "@/utils/contentFilter";

export interface PexelsImage {
  id: number | string;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  photographer_id: number;
  avg_color: string;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    portrait: string;
    landscape: string;
    tiny: string;
  };
  alt: string;
  title?: string;
  tags?: string;
  description?: string;
  contentRating?: ContentRating;
}

export interface PexelsVideo {
  id: number | string;
  width: number;
  height: number;
  url: string;
  image: string;
  duration: number;
  user: {
    id: number;
    name: string;
    url: string;
  };
  video_files: {
    id: number;
    quality: string;
    file_type: string;
    link: string;
    width: number;
    height: number;
    size: number;
  }[];
  video_pictures: {
    id: number;
    picture: string;
    nr: number;
  }[];
  title?: string;
  tags?: string;
  description?: string;
  contentRating?: ContentRating;
}

export const searchImages = async (query: string = "", page: number = 1, perPage: number = 20) => {
  const url = query 
    ? `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&page=${page}&per_page=${perPage}`
    : `https://api.pexels.com/v1/curated?page=${page}&per_page=${perPage}`;

  const response = await fetch(url, {
    headers: {
      'Authorization': PEXELS_API_KEY,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch images");
  }

  return response.json() as Promise<{
    photos: PexelsImage[];
    total_results: number;
    page: number;
    per_page: number;
    next_page?: string;
    prev_page?: string;
  }>;
};

export const searchVideos = async (query: string = "", page: number = 1, perPage: number = 20) => {
  const url = query
    ? `https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&page=${page}&per_page=${perPage}`
    : `https://api.pexels.com/videos/popular?page=${page}&per_page=${perPage}`;

  const response = await fetch(url, {
    headers: {
      'Authorization': PEXELS_API_KEY,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch videos");
  }

  return response.json() as Promise<{
    videos: PexelsVideo[];
    total_results: number;
    page: number;
    per_page: number;
    next_page?: string;
    prev_page?: string;
  }>;
};

export const getPopularImages = async (page: number = 1) => {
  return searchImages("", page);
};

export const getPopularVideos = async (page: number = 1) => {
  return searchVideos("", page);
};
