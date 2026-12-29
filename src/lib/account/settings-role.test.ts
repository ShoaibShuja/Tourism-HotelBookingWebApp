import { describe, expect, it } from "vitest";
import { settingsRole } from "./settings-role";

describe("settingsRole", () => {
  const now = new Date("2026-12-29T00:00:00Z");
  it("prioritizes administrator access", () =>
    expect(settingsRole(true, { active: true, expires_at: null }, now)).toBe("admin"));
  it("recognizes active, unexpired business access", () => {
    expect(settingsRole(false, { active: true, expires_at: null }, now)).toBe("business");
    expect(
      settingsRole(false, { active: true, expires_at: "2027-01-01T00:00:00Z" }, now),
    ).toBe("business");
  });
  it("treats missing, revoked and expired access as traveler", () => {
    expect(settingsRole(false, null, now)).toBe("traveler");
    expect(settingsRole(false, { active: false, expires_at: null }, now)).toBe(
      "traveler",
    );
    expect(
      settingsRole(false, { active: true, expires_at: "2026-12-29T00:00:00Z" }, now),
    ).toBe("traveler");
  });
});
