import {
  searchFreesound,
  getFreesoundPopular,
  getFreesoundByTag,
  getFreesoundGenres,
  FreesoundSound,
} from "@/services/freesound";
import {
  searchMusic as searchJamendo,
  getPopularMusic as getJamendoPopular,
  getMusicByGenre as getJamendoByGenre,
  getMusicGenres as getJamendoGenres,
  JamendoTrack,
} from "@/services/jamendo";

const FREESOUND_TOKEN =
  import.meta.env.VITE_FREESOUND_CLIENT_ID ||
  import.meta.env.VITE_FREESOUND_API_KEY ||
  "";

export interface MusicTrack {
  id: number | string;
  name: string;
  artist_name: string;
  album_image: string;
  duration?: number;
  audio?: string;
  audiodownload?: string;
  musicinfo?: {
    genre?: string[];
  };
  likes?: number;
  downloads?: number;
}

const DEFAULT_ALBUM =
  "https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=600&auto=format&fit=crop";

const mapFreesoundTrack = (sound: FreesoundSound): MusicTrack => {
  const preview =
    sound.previews?.["preview-hq-mp3"] || sound.previews?.["preview-lq-mp3"] || "";
  return {
    id: sound.id,
    name: sound.name,
    artist_name: sound.username || "Unknown",
    album_image:
      sound.images?.["waveform_m"] ||
      sound.images?.["spectral_m"] ||
      sound.images?.["waveform_l"] ||
      DEFAULT_ALBUM,
    duration: sound.duration,
    audio: preview,
    audiodownload: preview,
    musicinfo: {
      genre: sound.tags?.slice(0, 3) || [],
    },
    likes: sound.likes,
    downloads: sound.downloads,
  };
};

const mapJamendoTrack = (track: JamendoTrack): MusicTrack => track;

const useFreesound = Boolean(FREESOUND_TOKEN);

export const searchMusic = async (query: string = "", page: number = 1, perPage: number = 20) => {
  if (useFreesound) {
    const data = await searchFreesound(query, page, perPage);
    return {
      results: data.results.map(mapFreesoundTrack),
      count: data.count,
      page,
      per_page: perPage,
    };
  }

  const data = await searchJamendo(query, page, perPage);
  return {
    results: data.results.map(mapJamendoTrack),
    count: data.count,
    page,
    per_page: perPage,
  };
};

export const getPopularMusic = async (page: number = 1, perPage: number = 20) => {
  if (useFreesound) {
    const data = await getFreesoundPopular(page, perPage);
    return {
      results: data.results.map(mapFreesoundTrack),
      count: data.count,
      page,
      per_page: perPage,
    };
  }
  return getJamendoPopular(page, perPage);
};

export const getMusicByGenre = async (
  genre: string,
  page: number = 1,
  perPage: number = 20,
) => {
  if (useFreesound) {
    const data = await getFreesoundByTag(genre, page, perPage);
    return {
      results: data.results.map(mapFreesoundTrack),
      count: data.count,
      page,
      per_page: perPage,
    };
  }
  return getJamendoByGenre(genre, page, perPage);
};

export const getMusicGenres = async () => {
  if (useFreesound) {
    return getFreesoundGenres();
  }
  return getJamendoGenres();
};
