import { describe, expect, it } from "vitest";
import { dateRangesOverlap, kabulToday, monthWindow } from "@/lib/booking/dates";

describe("booking date handling", () => {
  it("uses the Kabul calendar date for the past boundary", () => {
    expect(kabulToday(new Date("2026-07-17T20:30:00.000Z"))).toBe("2026-07-18");
  });

  it("uses half-open ranges for availability conflicts", () => {
    expect(
      dateRangesOverlap("2026-08-10", "2026-08-13", "2026-08-12", "2026-08-15"),
    ).toBe(true);
    expect(
      dateRangesOverlap("2026-08-10", "2026-08-13", "2026-08-13", "2026-08-15"),
    ).toBe(false);
  });

  it("creates a full calendar window without timestamp conversions", () => {
    expect(monthWindow("2026-12-19")).toEqual({ start: "2026-12-01", end: "2027-01-12" });
  });
});
