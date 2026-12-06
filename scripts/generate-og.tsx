#!/usr/bin/env -S tsx
// Copyright (c) 2026 Windsor Nguyen. MIT License.

/**
 * Renders one Open Graph card per published page into public/og/.
 *
 * Type is Poppins Medium (SIL Open Font License) read from its Fontsource package, so
 * the build needs no network and no proprietary font files. It was picked for sterile
 * letterforms: single-story a, stick l, straight y, and a near-closed e.
 *
 * Run manually:  pnpm og
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { Resvg } from "@resvg/resvg-js";
import satori from "satori";

import { OG_HEIGHT, OG_SCALE, OG_WIDTH, ogImagePath } from "../src/lib/og";
import { siteMetadata } from "../src/lib/site";
import { readPostEntries } from "./lib/posts";
import { Card } from "./og/card";

const FONT_PATH = path.resolve(
  "node_modules/@fontsource/poppins/files/poppins-latin-500-normal.woff2",
);
const PUBLIC_DIR = path.resolve("public");

async function loadFont() {
  return { name: "Poppins", weight: 500 as const, data: await readFile(FONT_PATH) };
}

async function renderCard(
  pagePath: string,
  title: string,
  font: Awaited<ReturnType<typeof loadFont>>,
) {
  const svg = await satori(<Card title={title} />, {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: [font],
  });
  const png = new Resvg(svg, {
    fitTo: { mode: "zoom", value: OG_SCALE },
    font: { loadSystemFonts: false },
  })
    .render()
    .asPng();

  const outPath = path.join(PUBLIC_DIR, ogImagePath(pagePath));
  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, png);
  return outPath;
}

async function main() {
  const [font, posts] = await Promise.all([loadFont(), readPostEntries()]);
  const pages = [
    { path: "/", title: siteMetadata.title },
    ...posts
      .filter((post) => post.status === "published")
      .map((post) => ({ path: `/blog/${post.slug}`, title: post.title })),
  ];

  for (const page of pages) {
    const outPath = await renderCard(page.path, page.title, font);
    console.log(`og: ${path.relative(process.cwd(), outPath)}`);
  }
}

await main();
