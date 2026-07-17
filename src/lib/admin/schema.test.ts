import { describe, expect, it } from "vitest";
import { listingSchema } from "@/lib/admin/schema";

const attraction = {
  kind: "attraction" as const,
  slug: "test-place",
  cityId: 1,
  title: { en: "Place", fa: "مکان", ps: "ځای" },
  summary: { en: "Summary", fa: "خلاصه", ps: "لنډیز" },
  description: { en: "Description", fa: "توضیح", ps: "تشریح" },
  category: { en: "Historic", fa: "تاریخی", ps: "تاریخي" },
  amenityIds: [],
};

describe("listing coordinates", () => {
  it("accepts a complete coordinate pair", () => {
    expect(
      listingSchema.safeParse({
        ...attraction,
        latitude: 34.5553,
        longitude: 69.2075,
      }).success,
    ).toBe(true);
  });

  it("treats empty coordinate inputs as absent", () => {
    const result = listingSchema.safeParse({
      ...attraction,
      latitude: "",
      longitude: "",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.latitude).toBeUndefined();
      expect(result.data.longitude).toBeUndefined();
    }
  });

  it("rejects partial and out-of-range coordinates", () => {
    expect(listingSchema.safeParse({ ...attraction, latitude: 34.5553 }).success).toBe(
      false,
    );
    expect(
      listingSchema.safeParse({
        ...attraction,
        latitude: 91,
        longitude: 69.2075,
      }).success,
    ).toBe(false);
  });
});
