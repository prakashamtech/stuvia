const PIXABAY_API_KEY = import.meta.env.VITE_PIXABAY_API_KEY || 'your_pixabay_api_key';

export interface PixabayImage {
  id: number;
  pageURL: string;
  type: string;
  tags: string;
  previewURL: string;
  previewWidth: number;
  previewHeight: number;
  webformatURL: string;
  webformatWidth: number;
  webformatHeight: number;
  largeImageURL: string;
  imageWidth: number;
  imageHeight: number;
  imageSize: number;
  views: number;
  downloads: number;
  likes: number;
  comments: number;
  user_id: number;
  user: string;
  userImageURL: string;
}

export interface PixabayVideo {
  id: number;
  pageURL: string;
  type: string;
  tags: string;
  picture_id?: string;
  duration: number;
  videos: {
    large: {
      url: string;
      width: number;
      height: number;
      size: number;
    };
    medium: {
      url: string;
      width: number;
      height: number;
      size: number;
    };
    small: {
      url: string;
      width: number;
      height: number;
      size: number;
    };
    tiny: {
      url: string;
      width: number;
      height: number;
      size: number;
    };
  };
  views: number;
  downloads: number;
  likes: number;
  comments: number;
  user_id: number;
  user: string;
  userImageURL: string;
}

export const searchPixabayImages = async (query: string = "", page: number = 1, perPage: number = 20) => {
  const params = new URLSearchParams({
    key: PIXABAY_API_KEY,
    q: query || 'nature',
    page: page.toString(),
    per_page: perPage.toString(),
    safesearch: 'true',
    image_type: 'photo',
  });

  const response = await fetch(`https://pixabay.com/api/?${params}`);

  if (!response.ok) {
    throw new Error("Failed to fetch Pixabay images");
  }

  return response.json() as Promise<{
    hits: PixabayImage[];
    total: number;
    totalHits: number;
  }>;
};

export const searchPixabayVideos = async (query: string = "", page: number = 1, perPage: number = 20) => {
  const params = new URLSearchParams({
    key: PIXABAY_API_KEY,
    q: query || 'nature',
    page: page.toString(),
    per_page: perPage.toString(),
    safesearch: 'true',
  });

  const response = await fetch(`https://pixabay.com/api/videos/?${params}`);

  if (!response.ok) {
    throw new Error("Failed to fetch Pixabay videos");
  }

  return response.json() as Promise<{
    hits: PixabayVideo[];
    total: number;
    totalHits: number;
  }>;
};
