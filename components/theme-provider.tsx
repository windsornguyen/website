// Copyright (c) 2026 Windsor Nguyen. MIT License.

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

type Theme = "dark" | "light" | "system";

const STORAGE_KEY = "theme";
const DEFAULT_THEME: Theme = "system";

const ThemeContext = createContext<() => void>(() => {});

export function useThemeToggle() {
  return useContext(ThemeContext);
}

// localStorage is the source of truth; same-tab writes notify via this set,
// cross-tab writes arrive through the native "storage" event.
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function resolveTheme(theme: Theme): "dark" | "light" {
  if (theme !== "system") {
    return theme;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(
    subscribe,
    () => (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? DEFAULT_THEME,
    () => DEFAULT_THEME,
  );

  useEffect(() => {
    const root = document.documentElement;

    const css = document.createElement("style");
    css.textContent = "*, *::before, *::after { transition: none !important; }";
    document.head.appendChild(css);

    root.classList.remove("light", "dark");
    root.classList.add(resolveTheme(theme));

    // Force a reflow so the browser applies the no-transition override
    // before we remove it, ensuring zero animation frames leak through.
    void document.body.offsetHeight;
    document.head.removeChild(css);
  }, [theme]);

  function toggleTheme() {
    const next = resolveTheme(theme) === "dark" ? "light" : "dark";
    localStorage.setItem(STORAGE_KEY, next);
    for (const listener of listeners) {
      listener();
    }
  }

  return <ThemeContext value={toggleTheme}>{children}</ThemeContext>;
}
