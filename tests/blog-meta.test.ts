// Copyright (c) 2026 Windsor Nguyen. MIT License.

import { expect, it, vi } from "vitest";

import { meta } from "../app/routes/blog";
import { assertBlogSlug } from "../content/schema";

vi.mock("@/src/lib/content", () => ({ getPostBySlug: vi.fn() }));

it("publishes the loaded post's title and sharing metadata", () => {
  const slug = assertBlogSlug("example-post");
  const pathname = `/blog/${slug}`;
  const loaderData = {
    canonical: pathname,
    description: "A post about systems.",
    slug,
    title: "Example post",
  };
  const metadata = meta({
    loaderData,
    params: { slug },
    location: { pathname, search: "", hash: "", state: null, key: "default" },
    matches: [
      { id: "root", params: {}, pathname: "/", meta: [], loaderData: undefined },
      { id: "routes/blog", params: { slug }, pathname, meta: [], loaderData },
    ],
  });

  expect(metadata).toEqual(
    expect.arrayContaining([
      { title: "Example post | Windsor Nguyen" },
      { name: "description", content: "A post about systems." },
      { tagName: "link", rel: "canonical", href: `https://windsornguyen.com${pathname}` },
      { property: "og:title", content: "Example post | Windsor Nguyen" },
      { property: "og:description", content: "A post about systems." },
      { property: "og:url", content: `https://windsornguyen.com${pathname}` },
      { property: "og:image", content: `https://windsornguyen.com/og${pathname}.png` },
      { property: "og:image:width", content: "2400" },
      { property: "og:image:height", content: "1260" },
    ]),
  );
});
