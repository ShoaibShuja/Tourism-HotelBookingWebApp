import { describe, expect, it } from "vitest";
import {
  getListingFallbackCover,
  getListingFallbackImages,
} from "@/lib/catalog/fallback-images";

describe("listing fallback images", () => {
  it("uses all provided assets across the seeded listings", () => {
    const slugs = [
      "kabul-garden-residence-demo",
      "herat-old-city-guesthouse-demo",
      "bamyan-valley-lodge-demo",
      "mazar-courtyard-inn-demo",
      "kandahar-pomegranate-courtyard-expanded-demo",
      "jalalabad-riverside-guesthouse-expanded-demo",
      "ghazni-caravan-rest-expanded-demo",
      "lashkar-gah-garden-inn-expanded-demo",
      "samangan-mountain-guesthouse-expanded-demo",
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

    expect(urls).toHaveLength(21);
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
    expect(
      getListingFallbackCover("hotel", "kabul-garden-residence-demo", "Demo", "fa").alt,
    ).toBe("چشم‌انداز سفر در افغانستان");
    expect(
      getListingFallbackCover("hotel", "kabul-garden-residence-demo", "Demo", "ps").alt,
    ).toBe("د افغانستان د سفر منظره");
  });

  it("returns a stable photograph for an unknown listing", () => {
    const first = getListingFallbackCover("hotel", "future-listing", "Future", "en");
    const second = getListingFallbackCover("hotel", "future-listing", "Future", "en");

    expect(first).toEqual(second);
    expect(first.url).toMatch(/^\/images\/extra-images\//);
  });
});
