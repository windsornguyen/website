// Copyright (c) 2026 Windsor Nguyen. MIT License.

import { describe, expect, it } from "vitest";

import { formatPostDate } from "../src/lib/site";

// CI builds in UTC. A post published late in the evening Pacific time is already the
// next day in UTC, and the live site once listed one a day late because of it.
describe("formatPostDate", () => {
  const lateEveningPacific = "2026-05-06T05:10:42.157Z";

  it("dates posts in the author's time zone", () => {
    expect(formatPostDate(lateEveningPacific)).toBe("May 5, 2026");
  });

  it("spells out the month for captions", () => {
    expect(formatPostDate("2024-11-09T19:20:00Z", "long")).toBe("November 9, 2024");
  });
});
