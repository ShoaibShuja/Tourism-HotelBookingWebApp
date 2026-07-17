import { describe, expect, it } from "vitest";
import { hasValidCoordinates, openStreetMapUrl } from "@/lib/map/config";

describe("map configuration helpers", () => {
  it("requires a complete coordinate pair within geographic bounds", () => {
    expect(hasValidCoordinates(34.5553, 69.2075)).toBe(true);
    expect(hasValidCoordinates(null, 69.2075)).toBe(false);
    expect(hasValidCoordinates(91, 69.2075)).toBe(false);
    expect(hasValidCoordinates(34.5553, -181)).toBe(false);
  });

  it("builds an attributed OpenStreetMap location link", () => {
    expect(openStreetMapUrl(34.5553, 69.2075)).toBe(
      "https://www.openstreetmap.org/?mlat=34.5553&mlon=69.2075#map=15/34.5553/69.2075",
    );
  });
});
