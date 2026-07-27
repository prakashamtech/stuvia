/**
 * Content safety filtering for image, video and music feeds.
 *
 * This module provides a client-side safety net for media APIs that do not
 * expose a content rating field or whose safe-search parameters are not
 * strong enough.  It can be extended later to call an AI moderation service
 * without changing the public `isContentSafe` / `filterSafeContent` APIs.
 */

export type MediaType = "image" | "video" | "music";

export interface ContentRating {
  /** Explicit vendor rating, e.g. "safe" | "questionable" | "unsafe" */
  rating?: "safe" | "questionable" | "unsafe" | string;
  /** Boolean moderation flags if returned by the provider */
  isNsfw?: boolean;
  isAdult?: boolean;
  isViolent?: boolean;
}

interface Moderatable {
  id: number | string;
  /** Content rating metadata attached during normalization */
  contentRating?: ContentRating;
  /** Text fields that should be scanned for unsafe keywords */
  alt?: string;
  tags?: string;
  title?: string;
  description?: string;
}

// Keep lowercase for case-insensitive matching.
const NSFW_KEYWORDS = new Set([
  "nude",
  "nudity",
  "naked",
  "nsfw",
  "porn",
  "porno",
  "pornographic",
  "sex",
  "sexual",
  "erotic",
  "adult",
  "explicit",
  "fetish",
  "lingerie",
  "bikini", // can be unsafe depending on context; kept conservative
  "underwear",
  "topless",
  "breasts",
  "genital",
  "nipple",
  "ass",
  "butt",
  "bdsm",
  "escort",
  "prostitute",
  "strip",
  "stripping",
  "swinger",
  "xxx",
  "18+",
  "bare",
]);

const UNSAFE_RATINGS = new Set(["unsafe", "adult", "mature", "restricted"]);

const normalizeText = (value: unknown): string =>
  String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9+\s]/g, " ");

const hasNsfwKeyword = (text: string): boolean => {
  const words = normalizeText(text).split(/\s+/).filter(Boolean);
  return words.some((word) => NSFW_KEYWORDS.has(word));
};

const isRatingUnsafe = (rating?: ContentRating): boolean => {
  if (!rating) return false;

  if (rating.isNsfw || rating.isAdult || rating.isViolent) {
    return true;
  }

  if (rating.rating && UNSAFE_RATINGS.has(rating.rating.toLowerCase())) {
    return true;
  }

  return false;
};

/**
 * Determines whether a single item is safe to display.
 *
 * If the provider already exposes a moderation flag / rating, that is used
 * first.  Otherwise the item's textual metadata is scanned for unsafe terms.
 * This placeholder implementation can be swapped for an AI moderation API
 * without touching consumers.
 */
export const isContentSafe = (
  item: Moderatable,
  _type: MediaType = "image",
): boolean => {
  // 1. Trust explicit vendor moderation flags when present.
  if (isRatingUnsafe(item.contentRating)) {
    return false;
  }

  // 2. Fallback: keyword blocklist on descriptive text.
  const textToScan = [
    item.alt,
    item.tags,
    item.title,
    item.description,
  ].join(" ");

  return !hasNsfwKeyword(textToScan);
};

/**
 * Filters an array of media items, returning only safe content.
 */
export const filterSafeContent = <T extends Moderatable>(
  items: T[],
  type: MediaType = "image",
): T[] => {
  const safe: T[] = [];
  for (const item of items) {
    if (isContentSafe(item, type)) {
      safe.push(item);
    }
  }
  return safe;
};
