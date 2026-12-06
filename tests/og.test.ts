// Copyright (c) 2026 Windsor Nguyen. MIT License.

import { describe, expect, it } from "vitest";

import { ogImagePath } from "../src/lib/og";

// The generator writes to ogImagePath() and meta tags read from it, so these
// paths are the contract between the two.
describe("ogImagePath", () => {
  it("names the home card index", () => {
    expect(ogImagePath("/")).toBe("/og/index.png");
  });

  it("mirrors the page path for posts", () => {
    expect(ogImagePath("/blog/one-year-at-dedalus")).toBe("/og/blog/one-year-at-dedalus.png");
  });

  it("ignores a trailing slash", () => {
    expect(ogImagePath("/blog/first-post/")).toBe("/og/blog/first-post.png");
  });
});
