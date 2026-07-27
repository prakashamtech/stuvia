/**
 * Feed randomization helpers.
 *
 * Provides fast, unbiased shuffling with an optional seed so that a session
 * can feel fresh on every visit while remaining deterministic within that
 * session.  A Fisher-Yates shuffle is used for O(n) performance.
 */

export interface RandomizableFeedItem {
  id: number | string;
  type?: string;
}

// Simple LCG PRNG so seeded shuffles are reproducible when needed.
const createSeededRng = (seed: number) => {
  let state = seed >>> 0;
  if (state === 0) state = 123456789;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

/**
 * In-place Fisher-Yates shuffle.  When a seed is provided the result is
 * deterministic; when omitted Math.random() is used.
 */
export const shuffleArray = <T>(array: T[], seed?: number): T[] => {
  const rng = seed !== undefined ? createSeededRng(seed) : Math.random;
  const copy = [...array];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(rng() * (index + 1));
    [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
  }

  return copy;
};

let sessionSeed: number | null = null;

/**
 * Generates a stable integer seed for the current SPA session.  Because this
 * is a module-level value, it is reset on every full page reload, giving the
 * user a fresh feed on each visit/refresh while staying consistent for the
 * lifetime of the running JavaScript bundle.
 */
export const getSessionSeed = (): number => {
  if (sessionSeed !== null) {
    return sessionSeed;
  }

  sessionSeed = Math.floor(Math.random() * 1_000_000_000);
  return sessionSeed;
};

/**
 * Interleaves images and videos naturally so neither media type dominates.
 * Items already have an `id` and optional `type` field.
 */
export const mixMediaTypes = <T extends RandomizableFeedItem>(
  items: T[],
  seed?: number,
): T[] => {
  const images = items.filter((item) => !item.type || item.type === "image");
  const videos = items.filter((item) => item.type === "video");

  const shuffledImages = shuffleArray(images, seed);
  const shuffledVideos = shuffleArray(videos, seed ? seed + 1 : undefined);

  const mixed: T[] = [];
  const maxLength = Math.max(shuffledImages.length, shuffledVideos.length);

  for (let index = 0; index < maxLength; index += 1) {
    if (shuffledImages[index]) mixed.push(shuffledImages[index]);
    if (shuffledVideos[index]) mixed.push(shuffledVideos[index]);
  }

  return mixed;
};

/**
 * Removes duplicate items based on `id` while preserving order.
 */
export const dedupeById = <T extends RandomizableFeedItem>(items: T[]): T[] => {
  const seen = new Set<number | string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
};
