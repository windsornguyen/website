// Copyright (c) 2026 Windsor Nguyen. MIT License.

/**
 * Blog post view counts — server-only data path.
 *
 * Reads and writes against the page_views table via the admin client.
 * Throws on Supabase failure rather than silently returning stale numbers.
 */

import type { BlogSlug } from "../../content/schema";
import type { SupabaseAdminClient } from "./supabase-admin";

type PageViewRow = {
  count: number;
};

export async function getViewCount(supabase: SupabaseAdminClient, slug: BlogSlug): Promise<number> {
  const { data, error } = await supabase
    .from("page_views")
    .select("count")
    .eq("slug", slug)
    .maybeSingle<PageViewRow>();

  if (error) {
    throw new Error(`Failed to read view count for "${slug}": ${error.message}`);
  }

  return data?.count ?? 0;
}

export async function incrementViewCount(
  supabase: SupabaseAdminClient,
  slug: BlogSlug,
): Promise<number> {
  const { data, error } = await supabase.rpc("increment_page_view", {
    page_slug: slug,
  });

  if (error || data === null) {
    throw new Error(
      `Failed to increment view count for "${slug}": ${error?.message ?? "no data returned"}`,
    );
  }

  return data;
}
