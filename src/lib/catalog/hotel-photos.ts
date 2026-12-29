import type { AppLocale } from "@/i18n/routing";
import type { CatalogImage } from "@/lib/catalog/types";

type HotelPhoto = {
  file: string;
  credit: NonNullable<CatalogImage["credit"]>;
  placeAlt?: Record<AppLocale, string>;
};

const ccBy2 = { label: "CC BY 2.0", url: "https://creativecommons.org/licenses/by/2.0/" };
const ccBySa3 = {
  label: "CC BY-SA 3.0",
  url: "https://creativecommons.org/licenses/by-sa/3.0/",
};
const ccBySa4 = {
  label: "CC BY-SA 4.0",
  url: "https://creativecommons.org/licenses/by-sa/4.0/",
};
const commons = "https://commons.wikimedia.org/wiki/File:";

const hotelPhotos = {
  grand: {
    file: "kabul-grand-hotel",
    credit: {
      author: "ninara",
      sourceUrl: commons + "Serena_Hotel_in_Kabul-2013.jpg",
      license: ccBy2,
    },
  },
  intercontinental: {
    file: "kabul-intercontinental-hotel",
    credit: {
      author: "Casimiri",
      sourceUrl: commons + "Inter-Con_Kabul.jpg",
      license: ccBySa3,
    },
  },
  golden: {
    file: "kabul-golden-star-hotel",
    credit: {
      author: "Masoud Akbari",
      sourceUrl: commons + "The_Hotel_in_Kabul_-_panoramio.jpg",
      license: ccBySa3,
    },
  },
  kabul: {
    file: "kabul-city",
    placeAlt: { en: "View of Kabul", fa: "نمای شهر کابل", ps: "د کابل ښار منظره" },
    credit: {
      author: "Masoud Akbari",
      sourceUrl: commons + "Modern_Kabul_-_panoramio.jpg",
      license: ccBySa3,
    },
  },
  herat: {
    file: "herat-city",
    placeAlt: { en: "View of Herat", fa: "نمای شهر هرات", ps: "د هرات ښار منظره" },
    credit: {
      author: "S.K. Vemmer",
      sourceUrl: commons + "Herat_in_June_2011.jpg",
    },
  },
  bamyan: {
    file: "bamyan-valley",
    placeAlt: {
      en: "Cliffs above the Bamyan Valley",
      fa: "صخره‌های بالای دره بامیان",
      ps: "د بامیانو درې پر سر ګړنګونه",
    },
    credit: { author: "Ken Scar", sourceUrl: commons + "Bamyan_Valley_in_2012.jpg" },
  },
  mazar: {
    file: "mazar-shrine",
    placeAlt: {
      en: "The Blue Mosque in Mazar-i-Sharif",
      fa: "مسجد کبود در مزار شریف",
      ps: "په مزار شریف کې شین جومات",
    },
    credit: {
      author: "Steve Evans",
      sourceUrl: commons + "Mazar-e_sharif_-_Steve_Evans.jpg",
      license: ccBy2,
    },
  },
  kandahar: {
    file: "kandahar-valley",
    placeAlt: {
      en: "The Arghandab River valley near Kandahar",
      fa: "دره دریای ارغنداب در نزدیکی قندهار",
      ps: "کندهار ته نږدې د ارغنداب سیند دره",
    },
    credit: {
      author: "Mark Ray",
      sourceUrl: commons + "Arghandab_River_Valley_between_Kandahar_and_Lashkar_Gah.jpg",
    },
  },
  jalalabad: {
    file: "jalalabad-city",
    placeAlt: {
      en: "A street in Jalalabad",
      fa: "جاده‌ای در جلال‌آباد",
      ps: "په جلال اباد کې یو سړک",
    },
    credit: {
      author: "Goosemountains",
      sourceUrl: commons + "Jalalabad_in_Nangarhar_Province.jpg",
      license: ccBy2,
    },
  },
  ghazni: {
    file: "ghazni-minaret",
    placeAlt: {
      en: "A minaret in Ghazni",
      fa: "مناره‌ای در غزنی",
      ps: "په غزني کې یو منار",
    },
    credit: {
      author: "Bluuurgh",
      sourceUrl: commons + "Ghazni-Minaret.jpg",
    },
  },
  lashkarGah: {
    file: "lashkar-gah-river",
    placeAlt: {
      en: "Riverside homes in Lashkar Gah",
      fa: "خانه‌های کنار دریا در لشکرگاه",
      ps: "په لښکرګاه کې د سیند پر غاړه کورونه",
    },
    credit: {
      author: "Abdul Wali",
      sourceUrl: commons + "Lashkar_Gah_-_Houses_near_to_the_River.jpg",
    },
  },
  samangan: {
    file: "samangan-stupa",
    placeAlt: {
      en: "Takht-e Rostam stupa near Aybak",
      fa: "استوپای تخت رستم در نزدیکی ایبک",
      ps: "ایبک ته نږدې د تخت رستم سټوپا",
    },
    credit: {
      author: "AhmadElhan",
      sourceUrl: commons + "Takht-E_rostum.jpg",
      license: ccBySa4,
    },
  },
  fayzabad: {
    file: "fayzabad-city",
    placeAlt: {
      en: "Fayzabad in Badakhshan",
      fa: "فیض‌آباد در بدخشان",
      ps: "د بدخشان فیض اباد",
    },
    credit: {
      author: "Khwahan",
      sourceUrl: commons + "Fayzabad_City_of_Badakhshan.jpg",
      license: ccBySa3,
    },
  },
} satisfies Record<string, HotelPhoto>;

const photoByHotel: Readonly<Record<string, keyof typeof hotelPhotos>> = {
  "kabul-taj-hotel": "kabul",
  "kabul-star-hotel": "kabul",
  "kabul-grand-hotel": "grand",
  "kabul-intercontinental-hotel": "intercontinental",
  "kabul-park-star-hotel": "kabul",
  "kabul-khyber-hotel": "kabul",
  "kabul-golden-star-hotel": "golden",
  "herat-arg-hotel": "herat",
  "herat-sadaf-hotel": "herat",
  "bamyan-gholghola-hotel": "bamyan",
  "bamyan-royal-hotel": "bamyan",
  "jalalabad-spinghar-hotel": "jalalabad",
  "mazar-barat-hotel": "mazar",
  "mazar-ghazanfar-hotel": "mazar",
  "mazar-kefayat-hotel": "mazar",
  "kandahar-royal-hotel": "kandahar",
  "kandahar-nfc-hotel": "kandahar",
  "fayzabad-bam-dunya-hotel": "fayzabad",
  "fayzabad-qasri-kokcha": "fayzabad",
  "ghazni-taj-continental-hotel": "ghazni",
  "kabul-garden-residence-demo": "kabul",
  "herat-old-city-guesthouse-demo": "herat",
  "herat-garden-house": "herat",
  "bamyan-valley-lodge-demo": "bamyan",
  "mazar-courtyard-inn-demo": "mazar",
  "kandahar-pomegranate-courtyard-expanded-demo": "kandahar",
  "jalalabad-riverside-guesthouse-expanded-demo": "jalalabad",
  "ghazni-caravan-rest-expanded-demo": "ghazni",
  "lashkar-gah-garden-inn-expanded-demo": "lashkarGah",
  "samangan-mountain-guesthouse-expanded-demo": "samangan",
};

export function getHotelPhoto(slug: string, title: string | null, locale: AppLocale) {
  if (!Object.hasOwn(photoByHotel, slug)) return;

  const photo: HotelPhoto = hotelPhotos[photoByHotel[slug]];

  return {
    alt: photo.placeAlt?.[locale] ?? title ?? "",
    credit: photo.credit,
    ...(photo.placeAlt ? { illustrative: true as const } : {}),
    url: `/images/hotel-catalog/${photo.file}.webp`,
  };
}
