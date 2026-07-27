import { searchImages as searchPexelsImages, searchVideos as searchPexelsVideos, PexelsImage, PexelsVideo } from "@/services/pexels";
import { searchPixabayImages, searchPixabayVideos, PixabayImage, PixabayVideo } from "@/services/pixabay";
import { addUnsplashAttribution, searchUnsplashImages, UnsplashImage } from "@/services/unsplash";
import { filterSafeContent } from "@/utils/contentFilter";

const mergeByAlternating = <T>(primary: T[], secondary: T[]) => {
  const merged: T[] = [];
  const maxLength = Math.max(primary.length, secondary.length);

  for (let index = 0; index < maxLength; index += 1) {
    if (primary[index]) {
      merged.push(primary[index]);
    }
    if (secondary[index]) {
      merged.push(secondary[index]);
    }
  }

  return merged;
};

const mergeByRoundRobin = <T>(lists: T[][]) => {
  const merged: T[] = [];
  const maxLength = Math.max(0, ...lists.map((list) => list.length));

  for (let index = 0; index < maxLength; index += 1) {
    for (const list of lists) {
      if (list[index]) {
        merged.push(list[index]);
      }
    }
  }

  return merged;
};

const distributePerPage = (total: number, buckets: number) => {
  const base = Math.floor(total / buckets);
  let remainder = total % buckets;

  return Array.from({ length: buckets }, () => {
    const value = base + (remainder > 0 ? 1 : 0);
    remainder = Math.max(0, remainder - 1);
    return value;
  });
};

const normalizePixabayImage = (image: PixabayImage): PexelsImage => {
  const altText = image.tags
    ? image.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .join(" ")
    : "Pixabay image";

  return {
    id: `pixabay-${image.id}`,
    width: image.imageWidth,
    height: image.imageHeight,
    url: image.pageURL,
    photographer: image.user,
    photographer_url: image.pageURL,
    photographer_id: image.user_id,
    avg_color: "#000000",
    src: {
      original: image.largeImageURL,
      large2x: image.largeImageURL,
      large: image.largeImageURL,
      medium: image.webformatURL,
      small: image.webformatURL,
      portrait: image.webformatURL,
      landscape: image.webformatURL,
      tiny: image.previewURL,
    },
    alt: altText,
  };
};

const normalizeUnsplashImage = (image: UnsplashImage): PexelsImage => {
  const altText = image.description || image.alt_description || "Unsplash image";
  const photographerId = Number(image.user.id);

  return {
    id: `unsplash-${image.id}`,
    width: image.width,
    height: image.height,
    url: addUnsplashAttribution(image.links.html),
    photographer: image.user.name,
    photographer_url: addUnsplashAttribution(image.user.links.html),
    photographer_id: Number.isNaN(photographerId) ? 0 : photographerId,
    avg_color: image.color || "#000000",
    src: {
      original: image.urls.full,
      large2x: image.urls.full,
      large: image.urls.regular,
      medium: image.urls.small,
      small: image.urls.small,
      portrait: image.urls.regular,
      landscape: image.urls.regular,
      tiny: image.urls.thumb,
    },
    alt: altText,
  };
};

const getPixabayVideoThumbnail = (video: PixabayVideo) => {
  if (video.picture_id) {
    return `https://i.vimeocdn.com/video/${video.picture_id}_295x166.jpg`;
  }

  return video.userImageURL || "";
};

const buildPixabayVideoFiles = (video: PixabayVideo) => {
  const files: PexelsVideo["video_files"] = [];

  const addFile = (quality: string, file?: PixabayVideo["videos"]["large"]) => {
    if (!file) {
      return;
    }

    files.push({
      id: Number(`${video.id}${files.length + 1}`),
      quality,
      file_type: "video/mp4",
      link: file.url,
      width: file.width,
      height: file.height,
      size: file.size,
    });
  };

  addFile("large", video.videos?.large);
  addFile("medium", video.videos?.medium);
  addFile("small", video.videos?.small);
  addFile("tiny", video.videos?.tiny);

  return files;
};

const normalizePixabayVideo = (video: PixabayVideo): PexelsVideo => {
  const videoFiles = buildPixabayVideoFiles(video);
  const thumbnail = getPixabayVideoThumbnail(video);
  const primaryFile = videoFiles[0];

  return {
    id: `pixabay-${video.id}`,
    width: primaryFile?.width || 0,
    height: primaryFile?.height || 0,
    url: video.pageURL,
    image: thumbnail,
    duration: video.duration,
    user: {
      id: video.user_id,
      name: video.user,
      url: video.pageURL,
    },
    video_files: videoFiles,
    video_pictures: thumbnail
      ? [
          {
            id: 0,
            picture: thumbnail,
            nr: 0,
          },
        ]
      : [],
  };
};

export const searchCombinedImages = async (
  query: string = "",
  page: number = 1,
  perPage: number = 20,
): Promise<{ photos: PexelsImage[]; total_results: number; page: number; per_page: number }> => {
  const [perPagePexels, perPagePixabay, perPageUnsplash] = distributePerPage(perPage, 3);

  const [pexelsResult, pixabayResult, unsplashResult] = await Promise.allSettled([
    perPagePexels > 0 ? searchPexelsImages(query, page, perPagePexels) : Promise.resolve(null),
    perPagePixabay > 0 ? searchPixabayImages(query, page, perPagePixabay) : Promise.resolve(null),
    perPageUnsplash > 0 ? searchUnsplashImages(query, page, perPageUnsplash) : Promise.resolve(null),
  ]);

  const allRejected = [pexelsResult, pixabayResult, unsplashResult].every(
    (result) => result.status === "rejected",
  );

  if (allRejected) {
    throw new Error("Failed to fetch images from all sources");
  }

  const pexelsPhotos = pexelsResult.status === "fulfilled" && pexelsResult.value
    ? (filterSafeContent(pexelsResult.value.photos, "image") as PexelsImage[])
    : [];
  const pixabayPhotos = pixabayResult.status === "fulfilled" && pixabayResult.value
    ? (filterSafeContent(pixabayResult.value.hits.map(normalizePixabayImage), "image") as PexelsImage[])
    : [];
  const unsplashPhotos = unsplashResult.status === "fulfilled" && unsplashResult.value
    ? (filterSafeContent(unsplashResult.value.results.map(normalizeUnsplashImage), "image") as PexelsImage[])
    : [];

  return {
    photos: mergeByRoundRobin([pexelsPhotos, pixabayPhotos, unsplashPhotos]),
    total_results:
      (pexelsResult.status === "fulfilled" && pexelsResult.value ? pexelsResult.value.total_results : 0) +
      (pixabayResult.status === "fulfilled" && pixabayResult.value ? pixabayResult.value.totalHits : 0) +
      (unsplashResult.status === "fulfilled" && unsplashResult.value ? unsplashResult.value.total : 0),
    page,
    per_page: perPage,
  };
};

export const searchCombinedVideos = async (
  query: string = "",
  page: number = 1,
  perPage: number = 20,
): Promise<{ videos: PexelsVideo[]; total_results: number; page: number; per_page: number }> => {
  const perPagePexels = Math.max(1, Math.ceil(perPage / 2));
  const perPagePixabay = Math.max(1, Math.floor(perPage / 2));

  const [pexelsResult, pixabayResult] = await Promise.allSettled([
    searchPexelsVideos(query, page, perPagePexels),
    searchPixabayVideos(query, page, perPagePixabay),
  ]);

  if (pexelsResult.status === "rejected" && pixabayResult.status === "rejected") {
    throw new Error("Failed to fetch videos from both sources");
  }

  const pexelsVideos = pexelsResult.status === "fulfilled"
    ? (filterSafeContent(pexelsResult.value.videos, "video") as PexelsVideo[])
    : [];
  const pixabayVideos = pixabayResult.status === "fulfilled"
    ? (filterSafeContent(pixabayResult.value.hits.map(normalizePixabayVideo), "video") as PexelsVideo[])
    : [];

  return {
    videos: mergeByAlternating(pexelsVideos, pixabayVideos),
    total_results:
      (pexelsResult.status === "fulfilled" ? pexelsResult.value.total_results : 0) +
      (pixabayResult.status === "fulfilled" ? pixabayResult.value.totalHits : 0),
    page,
    per_page: perPage,
  };
};

export const getPopularImages = async (page: number = 1, perPage: number = 20) => {
  return searchCombinedImages("", page, perPage);
};

export const getPopularVideos = async (page: number = 1, perPage: number = 20) => {
  return searchCombinedVideos("", page, perPage);
};
