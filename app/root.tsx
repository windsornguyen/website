// Copyright (c) 2026 Windsor Nguyen. MIT License.

import { Draft } from "draft";
import { useEffect, useState, type ReactNode } from "react";
import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useRouteError,
} from "react-router";

import { CommandMenuProvider } from "@/components/command-menu";
import SiteChrome from "@/components/site-chrome";
import { ThemeProvider, useThemeToggle } from "@/components/theme-provider";
import { parseBlogSlug } from "@/content/schema";
import { getAllPosts, getPostBySlug } from "@/src/lib/content";
import { buildHomeMachineMarkdown, buildPostMachineMarkdown } from "@/src/lib/machine-markdown";
import { siteMetadata, socialLinks } from "@/src/lib/site";
import appCss from "@/src/styles.css?inline";

import { buildPageMeta } from "./meta";

const gaId = import.meta.env.VITE_GA_ID;

export function links() {
  return [
    { rel: "icon", href: "/favicon.ico" },
    { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" },
    { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
  ];
}

export function meta() {
  return buildPageMeta({
    canonicalPath: "/",
    description: siteMetadata.description,
    title: siteMetadata.title,
  });
}

export function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {gaId ? <GoogleAnalyticsScripts gaId={gaId} /> : null}
        <Meta />
        <Links />
        <style dangerouslySetInnerHTML={{ __html: appCss }} />
      </head>
      <body>
        {children}
        {import.meta.env.DEV && <Draft />}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <RootLayout />;
}

export function ErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <RootLayout>
        <main className="space-y-4 pt-12">
          <h1 className="text-fg text-2xl font-medium">404</h1>
          <p className="text-fg-emphasis leading-snug">This page does not exist.</p>
          <Link className="text-blue-500 hover:text-blue-700" to="/">
            Go Home
          </Link>
        </main>
      </RootLayout>
    );
  }

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "Unknown route error";

  return (
    <RootLayout>
      <main className="space-y-4 pt-12">
        <h1 className="text-fg text-2xl font-medium">Route error</h1>
        <p className="text-fg-emphasis leading-snug">{message}</p>
      </main>
    </RootLayout>
  );
}

function ThemeToggle() {
  const toggleTheme = useThemeToggle();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="text-fg-muted hover:text-fg-secondary flex h-7 w-7 items-center justify-center rounded-full transition-colors"
      aria-label="Toggle theme"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="block dark:hidden"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </svg>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="hidden dark:block"
      >
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
    </button>
  );
}

function MachineToggle({ machine, onToggle }: { machine: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="text-fg-muted hover:text-fg-secondary flex h-7 w-7 items-center justify-center rounded-full transition-colors"
      aria-label="Toggle machine mode"
      title={machine ? "Human mode" : "Machine mode"}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {machine ? (
          <>
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </>
        ) : (
          <>
            <rect x="4" y="4" width="16" height="16" rx="2" />
            <path d="M9 9h.01" />
            <path d="M15 9h.01" />
            <path d="M9 15h6" />
          </>
        )}
      </svg>
    </button>
  );
}

function MachineView() {
  const location = useLocation();
  const blogMatch = location.pathname.match(/^\/blog\/(.+)$/);
  const content = blogMatch
    ? buildBlogMachineMarkdown(blogMatch[1])
    : buildHomeMachineMarkdown(siteMetadata, getAllPosts());

  return <pre className="machine-pre break-words whitespace-pre-wrap">{content}</pre>;
}

function buildBlogMachineMarkdown(slugParam: string): string {
  const slug = parseBlogSlug(slugParam);
  const post = slug ? getPostBySlug(slug) : undefined;
  return post ? buildPostMachineMarkdown(siteMetadata, post) : "404: Post not found.";
}

function Footer() {
  return (
    <footer className="mt-12 pb-4 text-center">
      <div className="flex justify-center space-x-4 tracking-tight">
        {socialLinks.map((link) => (
          <a
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-fg-muted hover:text-fg-secondary transition-colors duration-200"
          >
            {link.name}
          </a>
        ))}
      </div>
    </footer>
  );
}

function RootLayout({ children = <Outlet /> }: Readonly<{ children?: ReactNode }>) {
  const [machine, setMachine] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("machine", machine);
  }, [machine]);

  return (
    <ThemeProvider>
      <CommandMenuProvider>
        <div className="bg-surface text-fg flex min-h-screen flex-col px-8">
          <header className="bg-surface sticky top-0 z-10">
            <nav className="mx-auto flex w-full max-w-[60ch] items-center justify-between pt-4 pb-3">
              <Link
                to="/"
                className="text-fg hover:text-fg-secondary text-sm font-medium tracking-tight"
              >
                Windsor Nguyen
              </Link>
              <div className="flex items-center gap-0.5">
                <ThemeToggle />
                <MachineToggle machine={machine} onToggle={() => setMachine((prev) => !prev)} />
              </div>
            </nav>
          </header>
          <main className="mx-auto w-full max-w-[60ch] flex-1 pt-1">
            {machine ? <MachineView /> : <SiteChrome>{children}</SiteChrome>}
          </main>
          {!machine && <Footer />}
        </div>
      </CommandMenuProvider>
    </ThemeProvider>
  );
}

function GoogleAnalyticsScripts({ gaId }: { gaId: string }) {
  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
      <script
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaId}');`,
        }}
      />
    </>
  );
}
