// Copyright (c) 2026 Windsor Nguyen. MIT License.

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

/**
 * A numbered note in the page margin, hidden until a reader asks for it: hovering the
 * phrase previews it, clicking the number pins it. Placement and numbering are pure CSS
 * (`.sidenote` in src/styles.css); the pin toggle is the only JavaScript. A note never
 * enters the text flow, so opening one never moves a line. `id` is stable across edits
 * so reader likes can key on it.
 *
 * In MDX (the editor writes this form):
 *   <Sidenote id="k3f9a1b2" note={"The note."}>the noted words</Sidenote>
 */
export default function Sidenote({
  id,
  children,
  note,
  side = "right",
}: {
  id: string;
  children: ReactNode;
  note: string;
  side?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [open]);

  return (
    <span
      className="sidenote"
      data-sidenote-id={id}
      data-side={side}
      data-open={open ? "" : undefined}
      ref={root}
    >
      <mark>{children}</mark>
      <button
        type="button"
        className="sidenote-number"
        aria-label="Sidenote"
        aria-expanded={open}
        aria-controls={`sidenote-${id}`}
        onClick={() => setOpen(!open)}
      />
      <span className="sidenote-note" id={`sidenote-${id}`} role="note">
        {note}
      </span>
    </span>
  );
}

const NOTE_SPACING = 8;

/** Where notes sit in the margin; must match the 64rem breakpoint in src/styles.css. */
const MARGINS = "(width >= 64rem)";

/**
 * Keeps margin notes from overlapping: each sits level with its line unless that would
 * overlap the note above it, in which case it moves down just below that note. Without
 * margins (narrow screens) notes float under their own lines and are left alone.
 */
export function stackSidenotes(article: HTMLElement) {
  const inMargins = matchMedia(MARGINS).matches;
  for (const side of ["left", "right"]) {
    const notes = [
      ...article.querySelectorAll<HTMLElement>(`.sidenote[data-side="${side}"] > .sidenote-note`),
    ];
    // Clear every shift first: a note that left the margin must not keep its old one.
    for (const note of notes) {
      note.style.translate = "";
    }
    if (!inMargins) {
      continue;
    }
    const tops = notes.map((note) => note.getBoundingClientRect().top);
    let floor = -Infinity;
    notes.forEach((note, index) => {
      const shift = Math.max(0, floor - tops[index]);
      note.style.translate = shift ? `0 ${shift}px` : "";
      floor = tops[index] + shift + note.offsetHeight + NOTE_SPACING;
    });
  }
}
