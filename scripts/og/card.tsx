// Copyright (c) 2026 Windsor Nguyen. MIT License.

import { OG_HEIGHT, OG_WIDTH } from "../../src/lib/og";

const BEIGE = "#efeae0";
const INK = "#1f1e1c";

/* A beige field and the title, set left and anchored below center. Titles grow
 * upward from a fixed baseline region, so one-line and two-line titles share a floor. */
export function Card({ title }: { title: string }) {
  return (
    <div
      style={{
        width: OG_WIDTH,
        height: OG_HEIGHT,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        padding: "0 160px 172px 72px",
        boxSizing: "border-box",
        background: BEIGE,
        color: INK,
        fontFamily: "Poppins",
        fontSize: 60,
        letterSpacing: "-0.035em",
        lineHeight: 1.12,
        textWrap: "balance",
      }}
    >
      {title}
    </div>
  );
}
