import { describe, expect, it } from "vitest";
import { attractions, getListing, hotels } from "@/lib/fixtures/discovery";

describe("discovery fixtures", () => {
  it("provides localized static content for every listing", () => {
    [...hotels, ...attractions].forEach((listing) => {
      expect(listing.title.en).toBeTruthy();
      expect(listing.title.fa).toBeTruthy();
      expect(listing.title.ps).toBeTruthy();
      expect(listing.description.en).toBeTruthy();
    });
  });

  it("finds a listing only within its public collection", () => {
    expect(getListing("hotel", "herat-garden-house")?.kind).toBe("hotel");
    expect(getListing("attraction", "herat-garden-house")).toBeUndefined();
  });
});
