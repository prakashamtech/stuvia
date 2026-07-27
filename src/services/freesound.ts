const FREESOUND_TOKEN =
  import.meta.env.VITE_FREESOUND_CLIENT_ID ||
  import.meta.env.VITE_FREESOUND_API_KEY ||
  "";

const FREESOUND_BASE_URL = "https://freesound.org/apiv2";

const SEARCH_FIELDS = [
  "id",
  "name",
  "username",
  "duration",
  "previews",
  "images",
  "tags",
  "downloads",
  "likes",
].join(",");

export interface FreesoundSound {
  id: number;
  name: string;
  username: string;
  duration?: number;
  previews?: Record<string, string>;
  images?: Record<string, string>;
  tags?: string[];
  downloads?: number;
  likes?: number;
}

export interface FreesoundResponse {
  results: FreesoundSound[];
  count: number;
  next?: string | null;
  previous?: string | null;
}

const ensureToken = () => {
  if (!FREESOUND_TOKEN) {
    throw new Error("Missing VITE_FREESOUND_CLIENT_ID in .env");
  }
};

const buildUrl = (path: string, params: Record<string, string>) => {
  const url = new URL(`${FREESOUND_BASE_URL}/${path}`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.append(key, value));
  url.searchParams.append("token", FREESOUND_TOKEN);
  return url.toString();
};

export const searchFreesound = async (
  query: string = "",
  page: number = 1,
  perPage: number = 20,
  filter?: string,
  sort: string = "downloads_desc",
) => {
  ensureToken();
  const params: Record<string, string> = {
    query: query || "ambient",
    page: page.toString(),
    page_size: perPage.toString(),
    fields: SEARCH_FIELDS,
    sort,
  };

  if (filter) {
    params.filter = filter;
  }

  const response = await fetch(buildUrl("search/text/", params));
  if (!response.ok) {
    throw new Error("Failed to fetch Freesound tracks");
  }

  return (await response.json()) as FreesoundResponse;
};

export const getFreesoundPopular = async (page: number = 1, perPage: number = 20) => {
  return searchFreesound("", page, perPage, undefined, "rating_desc");
};

export const getFreesoundByTag = async (
  tag: string,
  page: number = 1,
  perPage: number = 20,
) => {
  return searchFreesound("", page, perPage, `tag:${tag}`, "downloads_desc");
};

export const getFreesoundGenres = () => {
  return [
    "ambient",
    "cinematic",
    "lofi",
    "electronic",
    "hiphop",
    "acoustic",
    "synthwave",
    "soundtrack",
  ].map((name, index) => ({
    id: index + 1,
    name,
    slug: name,
  }));
};
