const UNSPLASH_ACCESS_KEY = import.meta.env.VITE_UNSPLASH_ACCESS_KEY || "your_unsplash_access_key";
const UNSPLASH_APP_ID = import.meta.env.VITE_UNSPLASH_APP_ID || "stuvia";

export interface UnsplashImage {
  id: string;
  width: number;
  height: number;
  color?: string | null;
  description?: string | null;
  alt_description?: string | null;
  urls: {
    raw: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
  };
  links: {
    html: string;
  };
  user: {
    id: string;
    name: string;
    links: {
      html: string;
    };
  };
}

export interface UnsplashSearchResponse {
  results: UnsplashImage[];
  total: number;
  total_pages: number;
}

export const addUnsplashAttribution = (url: string) => {
  if (!url) {
    return "";
  }

  try {
    const parsed = new URL(url);
    parsed.searchParams.set("utm_source", UNSPLASH_APP_ID);
    parsed.searchParams.set("utm_medium", "referral");
    return parsed.toString();
  } catch {
    return url;
  }
};

export const searchUnsplashImages = async (query: string = "", page: number = 1, perPage: number = 20) => {
  const url = query
    ? `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&page=${page}&per_page=${perPage}`
    : `https://api.unsplash.com/photos?order_by=popular&page=${page}&per_page=${perPage}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch Unsplash images");
  }

  if (query) {
    return response.json() as Promise<UnsplashSearchResponse>;
  }

  const results = await response.json() as UnsplashImage[];
  return {
    results,
    total: results.length,
    total_pages: 1,
  } as UnsplashSearchResponse;
};
