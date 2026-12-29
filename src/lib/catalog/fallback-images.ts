import type { AppLocale } from "@/i18n/routing";
import type { CatalogImage, CatalogKind } from "@/lib/catalog/types";

const IMAGE_ROOT = "/images/extra-images";

type ListingImageSet = {
  exact: boolean;
  files: readonly string[];
};

const listingImages: Record<string, ListingImageSet> = {
  "kabul-garden-residence-demo": {
    exact: false,
    files: ["ziarat-e-sakhi.jpg"],
  },
  "herat-old-city-guesthouse-demo": {
    exact: false,
    files: ["khajeh-abdullah-ansari.jpg"],
  },
  "bamyan-valley-lodge-demo": { exact: false, files: ["bamiyan 2.jpg"] },
  "mazar-courtyard-inn-demo": {
    exact: false,
    files: ["blue-mosque (1).jpg"],
  },
  "kandahar-pomegranate-courtyard-expanded-demo": {
    exact: false,
    files: ["buzkashi-stadium.jpg"],
  },
  "jalalabad-riverside-guesthouse-expanded-demo": {
    exact: false,
    files: ["green-mosque.jpg"],
  },
  "ghazni-caravan-rest-expanded-demo": {
    exact: false,
    files: ["friday-mosque.jpg"],
  },
  "lashkar-gah-garden-inn-expanded-demo": {
    exact: false,
    files: ["khost-mosque.jpg"],
  },
  "samangan-mountain-guesthouse-expanded-demo": {
    exact: false,
    files: ["bibi-mahroo-hill-night.jpg"],
  },
  "gardens-of-babur": {
    exact: true,
    files: ["garden-of-babur.jpg", "garden-of-babur 2.jpg"],
  },
  "national-museum-of-afghanistan": {
    exact: false,
    files: ["ziarat-e-sakhi-2.jpg"],
  },
  "herat-citadel": {
    exact: false,
    files: ["khajeh-abdullah-ansari-2.jpg"],
  },
  "herat-friday-mosque": {
    exact: true,
    files: ["the-friday-mosque-herat.jpg", "friday-mosque.jpg"],
  },
  "bamyan-valley": {
    exact: true,
    files: ["bamiyan valley.jpg", "bamiyan valley 2.jpg", "bamiyan.jpg", "bamiyan 2.jpg"],
  },
  "blue-mosque-mazar-i-sharif": {
    exact: true,
    files: ["blue-mosque.jpg", "blue-mosque (1).jpg"],
  },
  "band-e-amir-national-park-expanded-demo": {
    exact: false,
    files: ["bamiyan valley 2.jpg"],
  },
  "minaret-of-jam-expanded-demo": { exact: true, files: ["munar-jam.jpg"] },
  "ancient-city-of-balkh-expanded-demo": {
    exact: false,
    files: ["blue-mosque.jpg"],
  },
  "gawhar-shad-mausoleum-expanded-demo": {
    exact: false,
    files: ["khajeh-abdullah-ansari-2.jpg"],
  },
  "darul-aman-palace-expanded-demo": {
    exact: false,
    files: ["bibi-mahroo-hill.jpg"],
  },
  "takht-e-rostam-samangan-expanded-demo": {
    exact: false,
    files: ["bamiyan 2.jpg"],
  },
  "qala-e-bost-expanded-demo": {
    exact: false,
    files: ["buzkashi-stadium-2.jpg"],
  },
};

const fallbackPool = [
  "bamiyan valley.jpg",
  "bibi-mahroo-hill.jpg",
  "blue-mosque.jpg",
  "buzkashi-stadium-2.jpg",
  "garden-of-babur.jpg",
  "green-mosque.jpg",
  "khajeh-abdullah-ansari.jpg",
  "khost-mosque.jpg",
  "ziarat-e-sakhi.jpg",
] as const;

const illustrativeAlt: Record<AppLocale, string> = {
  en: "Afghanistan travel scene",
  fa: "چشم‌انداز سفر در افغانستان",
  ps: "د افغانستان د سفر منظره",
};

function stableIndex(value: string, length: number) {
  let hash = 0;
  for (const character of value) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return hash % length;
}

export function getListingFallbackImages(
  kind: CatalogKind,
  slug: string,
  title: string | null,
  locale: AppLocale,
): CatalogImage[] {
  const configured = listingImages[slug];
  const imageSet =
    configured ??
    ({
      exact: false,
      files: [fallbackPool[stableIndex(`${kind}:${slug}`, fallbackPool.length)]],
    } satisfies ListingImageSet);
  const alt = imageSet.exact && title ? title : illustrativeAlt[locale];

  return imageSet.files.map((file) => ({
    alt,
    ...(imageSet.exact ? {} : { illustrative: true }),
    url: `${IMAGE_ROOT}/${encodeURIComponent(file)}`,
  }));
}

export function getListingFallbackCover(
  kind: CatalogKind,
  slug: string,
  title: string | null,
  locale: AppLocale,
) {
  return getListingFallbackImages(kind, slug, title, locale)[0];
}
