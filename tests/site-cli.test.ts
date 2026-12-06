// Copyright (c) 2026 Windsor Nguyen. MIT License.

import { execFileSync } from "node:child_process";

import { expect, it } from "vitest";

// Runs the real CLI entrypoint. A refactor once dropped cli.parse(), which made every
// `pnpm site` command exit 0 without doing anything; only an end-to-end run catches that.
it("site post list prints every post as JSON", () => {
  const stdout = execFileSync(
    "pnpm",
    ["exec", "tsx", "scripts/site.ts", "post", "list", "--json"],
    {
      encoding: "utf8",
    },
  );
  const posts = JSON.parse(stdout) as { slug: string }[];

  expect(posts.length).toBeGreaterThan(0);
  expect(posts.every((post) => typeof post.slug === "string")).toBe(true);
});
