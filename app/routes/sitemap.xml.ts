// Copyright (c) 2026 Windsor Nguyen. MIT License.

import { getAllPosts } from "@/src/lib/content";
import { siteMetadata } from "@/src/lib/site";

export function loader() {
  const urls = [
    {
      loc: `${siteMetadata.siteUrl}/`,
      lastModified: new Date().toISOString(),
    },
    ...getAllPosts().map((post) => ({
      loc: `${siteMetadata.siteUrl}${post.canonical}`,
      lastModified: post.publishedAt,
    })),
  ];

  const body = urls
    .map(
      ({ loc, lastModified }) => `<url>
  <loc>${loc}</loc>
  <lastmod>${lastModified}</lastmod>
</url>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
