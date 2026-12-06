// Copyright (c) 2026 Windsor Nguyen. MIT License.

import type { MDXComponents } from "mdx/types";
import type { ComponentType } from "react";

import type { BlogSlug, ResolvedPostMetadata } from "../../content/schema";

type MdxPageComponent = ComponentType<{ components?: MDXComponents }>;

type BlogPostModule = {
  default: MdxPageComponent;
  postMetadata: ResolvedPostMetadata;
};

type BlogPostEntry = ResolvedPostMetadata & {
  Component: MdxPageComponent;
  rawSource: string;
};

const blogModules = import.meta.glob<BlogPostModule>("../../content/blog/*.mdx", { eager: true });
const rawModules = import.meta.glob<string>("../../content/blog/*.mdx", {
  eager: true,
  import: "default",
  query: "?raw",
});

const blogPosts: BlogPostEntry[] = Object.entries(blogModules)
  .map(([filepath, { default: Component, postMetadata }]) => {
    const rawSource = rawModules[filepath];
    if (!rawSource) {
      throw new Error(`Missing raw MDX source for "${filepath}".`);
    }

    return {
      ...postMetadata,
      Component,
      rawSource,
    };
  })
  .filter((post) => post.status === "published")
  .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt));

const postsBySlug = new Map(blogPosts.map((post) => [post.slug, post]));

export function getAllPosts(): BlogPostEntry[] {
  return blogPosts;
}

export function getPostBySlug(slug: BlogSlug): BlogPostEntry | undefined {
  return postsBySlug.get(slug);
}
