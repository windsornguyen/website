// Copyright (c) 2026 Windsor Nguyen. MIT License.

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

import { stackSidenotes } from "@/components/sidenote";

/** A document column (post, Research, Bio). Keeps its sidenotes from overlapping. */
export default function DocPage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const article = ref.current;
    if (!article) {
      return;
    }
    // Notes change size when opened and appear when the editor adds one; neither
    // resizes the article, so each note is watched too.
    const sizes = new ResizeObserver(() => stackSidenotes(article));
    const watch = () => {
      sizes.disconnect();
      sizes.observe(article);
      article.querySelectorAll(".sidenote-note").forEach((note) => sizes.observe(note));
    };
    const tree = new MutationObserver(watch);
    tree.observe(article, { childList: true, subtree: true });
    watch();
    return () => {
      sizes.disconnect();
      tree.disconnect();
    };
  }, []);

  return (
    <article ref={ref} className="doc-page">
      {children}
    </article>
  );
}
