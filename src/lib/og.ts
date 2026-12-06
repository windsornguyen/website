// Copyright (c) 2026 Windsor Nguyen. MIT License.

/** Open Graph card geometry. Cards are rasterized at 2x for crisp text on dense feeds. */
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
export const OG_SCALE = 2;

/**
 * Public path of the card for a canonical page path. The build-time generator writes
 * to exactly this path and the meta tags point at it, so the two cannot drift.
 */
export function ogImagePath(canonicalPath: string) {
  const page = canonicalPath === "/" ? "/index" : canonicalPath.replace(/\/$/, "");
  return `/og${page}.png`;
}
