// Copyright (c) 2026 Windsor Nguyen. MIT License.

export const siteMetadata = {
  title: "Windsor Nguyen",
  titleTemplate: "%s | Windsor Nguyen",
  description: "Windsor's personal website",
  siteUrl: "https://windsornguyen.com",
  twitterHandle: "@windsornguyen",
} as const;

/* Posts are dated in the author's time zone. Builds run in UTC, which would move a
 * late-evening post to the next day. */
const AUTHOR_TIME_ZONE = "America/Los_Angeles";

export function formatPostDate(iso: string, month: "short" | "long" = "short") {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month,
    day: "numeric",
    timeZone: AUTHOR_TIME_ZONE,
  }).format(new Date(iso));
}
