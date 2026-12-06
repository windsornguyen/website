// Copyright (c) 2026 Windsor Nguyen. MIT License.

import { Pre, type HighlightedCode } from "codehike/code";
import type { MDXComponents } from "mdx/types";
import type { ComponentPropsWithoutRef } from "react";

import Sidenote from "@/components/sidenote";
import ViewTransitionLink from "@/components/view-transition-link";

export const linkClass =
  "underline decoration-link-line underline-offset-2 transition-colors hover:decoration-link-line-hover";

export const mdxComponents: MDXComponents = {
  Sidenote,
  Code: ({ codeblock }: { codeblock: HighlightedCode }) => (
    <Pre code={codeblock} style={codeblock.style} />
  ),
  h1: (props: ComponentPropsWithoutRef<"h1">) => (
    <h1 className="transition-element text-h1 font-serif font-normal tracking-tight" {...props} />
  ),
  h2: (props: ComponentPropsWithoutRef<"h2">) => (
    <h2 className="text-fg-emphasis text-h2 font-serif font-normal" {...props} />
  ),
  h3: (props: ComponentPropsWithoutRef<"h3">) => (
    <h3 className="text-fg-emphasis text-h3 font-serif font-normal" {...props} />
  ),
  h4: (props: ComponentPropsWithoutRef<"h4">) => <h4 className="text-sm font-medium" {...props} />,
  p: (props: ComponentPropsWithoutRef<"p">) => (
    <p className="text-body text-fg leading-body" {...props} />
  ),
  ol: (props: ComponentPropsWithoutRef<"ol">) => (
    <ol className="text-body text-fg leading-body list-decimal space-y-0.5 pl-5" {...props} />
  ),
  ul: (props: ComponentPropsWithoutRef<"ul">) => (
    <ul className="text-body text-fg leading-body list-disc space-y-0.5 pl-5" {...props} />
  ),
  li: (props: ComponentPropsWithoutRef<"li">) => <li className="pl-0.5" {...props} />,
  em: (props: ComponentPropsWithoutRef<"em">) => <em className="font-medium" {...props} />,
  strong: (props: ComponentPropsWithoutRef<"strong">) => (
    <strong className="text-fg-emphasis font-semibold" {...props} />
  ),
  a: ({ href, children, ...props }: ComponentPropsWithoutRef<"a">) => {
    if (href?.startsWith("/")) {
      return (
        <ViewTransitionLink to={href} className={linkClass} {...props}>
          {children}
        </ViewTransitionLink>
      );
    }
    if (href?.startsWith("#")) {
      return (
        <a href={href} className={linkClass} {...props}>
          {children}
        </a>
      );
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass} {...props}>
        {children}
      </a>
    );
  },
  blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote className="border-edge text-fg-muted ml-[0.075em] border-l-2 pl-4" {...props} />
  ),
};
