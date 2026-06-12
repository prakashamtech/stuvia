const JAMENDO_CLIENT_ID = import.meta.env.VITE_JAMENDO_CLIENT_ID || 'your_jamendo_client_id';

export interface JamendoTrack {
  id: number;
  name: string;
  artist_name: string;
  artist_id: number;
  artist_url: string;
  album_name: string;
  album_id: number;
  album_image: string;
  image: string;
  duration: number;
  audio: string;
  audiodownload: string;
  license_cc: string;
  musicinfo: {
    genre: string[];
    mood: string[];
    instrument: string[];
  };
  shareurl: string;
  shorturl: string;
  waveurl: string;
}

export interface JamendoAlbum {
  id: number;
  name: string;
  artist_name: string;
  artist_id: number;
  artist_url: string;
  image: string;
  shareurl: string;
  shorturl: string;
}

export const searchMusic = async (query: string = "", page: number = 1, perPage: number = 20) => {
  const params = new URLSearchParams({
    client_id: JAMENDO_CLIENT_ID,
    format: 'json',
    limit: perPage.toString(),
    offset: ((page - 1) * perPage).toString(),
    include: 'musicinfo',
    order: 'popularity_total',
  });

  if (query) {
    params.append('search', query);
    params.append('searchfrom', 'music');
  }

  const response = await fetch(`https://api.jamendo.com/v3.0/tracks/?${params}`);

  if (!response.ok) {
    throw new Error("Failed to fetch music");
  }

  const data = await response.json();
  
  return {
    results: data.results as JamendoTrack[],
    count: data.headers?.count || 0,
    page,
    per_page: perPage,
  };
};

export const getPopularMusic = async (page: number = 1, perPage: number = 20) => {
  return searchMusic("", page, perPage);
};

export const getMusicByGenre = async (genre: string, page: number = 1, perPage: number = 20) => {
  const params = new URLSearchParams({
    client_id: JAMENDO_CLIENT_ID,
    format: 'json',
    limit: perPage.toString(),
    offset: ((page - 1) * perPage).toString(),
    include: 'musicinfo',
    order: 'popularity_total',
    genre,
  });

  const response = await fetch(`https://api.jamendo.com/v3.0/tracks/?${params}`);

  if (!response.ok) {
    throw new Error("Failed to fetch music by genre");
  }

  const data = await response.json();
  
  return {
    results: data.results as JamendoTrack[],
    count: data.headers?.count || 0,
    page,
    per_page: perPage,
  };
};

export const getMusicGenres = async () => {
  const params = new URLSearchParams({
    client_id: JAMENDO_CLIENT_ID,
    format: 'json',
  });

  const response = await fetch(`https://api.jamendo.com/v3.0/musicgenres/?${params}`);

  if (!response.ok) {
    throw new Error("Failed to fetch music genres");
  }

  const data = await response.json();
  return data.results as { id: number; name: string; slug: string }[];
};
