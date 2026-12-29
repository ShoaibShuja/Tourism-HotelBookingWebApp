import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  getListingFallbackCover,
  getListingFallbackImages,
} from "@/lib/catalog/fallback-images";

describe("listing fallback images", () => {
  it("keeps existing attraction photos mapped", () => {
    const slugs = [
      "gardens-of-babur",
      "national-museum-of-afghanistan",
      "herat-citadel",
      "herat-friday-mosque",
      "bamyan-valley",
      "blue-mosque-mazar-i-sharif",
      "band-e-amir-national-park-expanded-demo",
      "minaret-of-jam-expanded-demo",
      "ancient-city-of-balkh-expanded-demo",
      "gawhar-shad-mausoleum-expanded-demo",
      "darul-aman-palace-expanded-demo",
      "takht-e-rostam-samangan-expanded-demo",
      "qala-e-bost-expanded-demo",
    ];
    const urls = new Set(
      slugs.flatMap((slug) =>
        getListingFallbackImages("attraction", slug, "Listing", "en").map(
          (image) => image.url,
        ),
      ),
    );

    expect(urls).toHaveLength(15);
  });

  it("uses the listing title for exact matches", () => {
    expect(
      getListingFallbackCover("attraction", "gardens-of-babur", "Gardens of Babur", "en"),
    ).toEqual({
      alt: "Gardens of Babur",
      url: "/images/extra-images/garden-of-babur.jpg",
    });
  });

  it("labels illustrative images honestly in every locale", () => {
    const slug = "kabul-garden-residence-demo";
    expect(getListingFallbackCover("hotel", slug, "Demo", "en")).toMatchObject({
      alt: "View of Kabul",
      illustrative: true,
    });
    expect(getListingFallbackCover("hotel", slug, "Demo", "fa").alt).toBe(
      "نمای شهر کابل",
    );
    expect(getListingFallbackCover("hotel", slug, "Demo", "ps").alt).toBe(
      "د کابل ښار منظره",
    );
  });

  it("uses credited local photos for the new hotel catalog and existing demo hotels", () => {
    const seed = readFileSync("supabase/afghanistan-hotel-catalog.sql", "utf8");
    const realHotels = [...seed.matchAll(/^  \('([^']+)', '[^']+', [2-5],/gm)].map(
      (match) => match[1],
    );
    expect(new Set(realHotels).size).toBe(20);
    const demoHotels = [
      "herat-garden-house",
      "kabul-garden-residence-demo",
      "herat-old-city-guesthouse-demo",
      "bamyan-valley-lodge-demo",
      "mazar-courtyard-inn-demo",
      "kandahar-pomegranate-courtyard-expanded-demo",
      "jalalabad-riverside-guesthouse-expanded-demo",
      "ghazni-caravan-rest-expanded-demo",
      "lashkar-gah-garden-inn-expanded-demo",
      "samangan-mountain-guesthouse-expanded-demo",
    ];
    for (const slug of [...realHotels, ...demoHotels]) {
      const photo = getListingFallbackCover("hotel", slug, slug, "en");
      expect(photo.credit?.sourceUrl, slug).toMatch(
        /^https:\/\/commons\.wikimedia\.org\//,
      );
      expect(photo.url, slug).toMatch(/^\/images\/hotel-catalog\/[a-z-]+\.webp$/);
      expect(existsSync(resolve("public", `.${photo.url}`)), slug).toBe(true);
      if (demoHotels.includes(slug)) expect(photo.illustrative, slug).toBe(true);
    }
  });

  it("uses the hotel title for a verified property photo", () => {
    const photo = getListingFallbackCover(
      "hotel",
      "kabul-grand-hotel",
      "Kabul Grand",
      "en",
    );
    expect(photo.alt).toBe("Kabul Grand");
    expect(photo.illustrative).toBeUndefined();
  });

  it("returns a stable photograph for an unknown listing", () => {
    const first = getListingFallbackCover("hotel", "future-listing", "Future", "en");
    const second = getListingFallbackCover("hotel", "future-listing", "Future", "en");

    expect(first).toEqual(second);
    expect(first).toMatchObject({
      illustrative: true,
      url: "/images/home/afghanistan-highlands.webp",
    });
  });
});
