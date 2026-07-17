import type { AppLocale } from "@/i18n/routing";

export type LocalizedText = Record<AppLocale, string>;
export type ListingKind = "hotel" | "attraction";

export type Listing = {
  id: string;
  slug: string;
  kind: ListingKind;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  location: LocalizedText;
  category: LocalizedText;
  imageTone: "green" | "stone" | "sky";
  rating: number;
  reviews: number;
  priceFrom?: number;
  amenities: LocalizedText[];
  featured?: boolean;
};

export const hotels: Listing[] = [
  {
    id: "herat-garden-house",
    slug: "herat-garden-house",
    kind: "hotel",
    imageTone: "green",
    rating: 4.6,
    reviews: 24,
    priceFrom: 4200,
    featured: true,
    title: { en: "Herat Garden House", fa: "خانه باغ هرات", ps: "د هرات باغ کور" },
    summary: {
      en: "A quiet, sample stay close to Herat's old city.",
      fa: "اقامت نمونه و آرام در نزدیکی شهر کهن هرات.",
      ps: "د هرات زاړه ښار ته نږدې ارام نمونه استوګنځای.",
    },
    description: {
      en: "Sample fixture content for a welcoming stay with a courtyard, simple rooms, and an easy starting point for exploring the city.",
      fa: "محتوای نمونه برای اقامتی دلپذیر با حیاط، اتاق‌های ساده و آغاز آسان برای گشت‌وگذار در شهر.",
      ps: "د بېلګې لپاره د انګړ، ساده خونو او د ښار د سپړلو لپاره د اسانه پیل سره يو هرکلی کوونکی استوګنځای.",
    },
    location: { en: "Herat", fa: "هرات", ps: "هرات" },
    category: { en: "Guesthouse", fa: "مهمانخانه", ps: "مېلمستون" },
    amenities: [
      { en: "Breakfast", fa: "صبحانه", ps: "سهارنۍ" },
      { en: "Courtyard", fa: "حیاط", ps: "انګړ" },
      { en: "Wi-Fi", fa: "وای‌فای", ps: "وای فای" },
    ],
  },
  {
    id: "kabul-view-inn",
    slug: "kabul-view-inn",
    kind: "hotel",
    imageTone: "stone",
    rating: 4.4,
    reviews: 18,
    priceFrom: 5100,
    featured: true,
    title: {
      en: "Kabul View Inn",
      fa: "مهمانخانه چشم‌انداز کابل",
      ps: "د کابل لید مېلمستون",
    },
    summary: {
      en: "A sample city stay with practical comforts.",
      fa: "اقامت نمونه شهری با آسایش‌های کاربردی.",
      ps: "د عملي اسانتیاوو سره د ښار نمونه استوګنځای.",
    },
    description: {
      en: "Sample fixture content for travelers seeking a straightforward base in Kabul.",
      fa: "محتوای نمونه برای مسافرانی که در کابل دنبال اقامتگاهی ساده هستند.",
      ps: "د هغو مسافرو لپاره نمونه محتوا چې په کابل کې ساده استوګنځای غواړي.",
    },
    location: { en: "Kabul", fa: "کابل", ps: "کابل" },
    category: { en: "Hotel", fa: "هتل", ps: "هوټل" },
    amenities: [
      { en: "Private bathroom", fa: "حمام خصوصی", ps: "ځانګړی تشناب" },
      { en: "Reception", fa: "پذیرش", ps: "پذیرش" },
      { en: "Airport transfer", fa: "ترانسفر فرودگاه", ps: "د هوايي ډګر لېږد" },
    ],
  },
  {
    id: "balkh-courtyard",
    slug: "balkh-courtyard",
    kind: "hotel",
    imageTone: "sky",
    rating: 4.7,
    reviews: 31,
    priceFrom: 3900,
    title: {
      en: "Balkh Courtyard Stay",
      fa: "اقامت حیاط بلخ",
      ps: "د بلخ انګړ استوګنځای",
    },
    summary: {
      en: "A sample base for a slower visit to Balkh.",
      fa: "پایگاه نمونه برای سفری آرام‌تر به بلخ.",
      ps: "بلخ ته د ورو سفر لپاره نمونه اډه.",
    },
    description: {
      en: "Sample fixture content focused on a calm shared courtyard and local welcome.",
      fa: "محتوای نمونه با تمرکز بر حیاط مشترک آرام و پذیرایی محلی.",
      ps: "نمونه محتوا چې په ارام ګډ انګړ او ځايي هرکلي تمرکز لري.",
    },
    location: { en: "Balkh", fa: "بلخ", ps: "بلخ" },
    category: { en: "Guesthouse", fa: "مهمانخانه", ps: "مېلمستون" },
    amenities: [
      { en: "Tea service", fa: "سرویس چای", ps: "د چای خدمت" },
      { en: "Family rooms", fa: "اتاق خانوادگی", ps: "د کورنۍ خونې" },
      { en: "Local guidance", fa: "راهنمای محلی", ps: "ځايي لارښوونه" },
    ],
  },
];

export const attractions: Listing[] = [
  {
    id: "blue-mosque",
    slug: "blue-mosque",
    kind: "attraction",
    imageTone: "sky",
    rating: 4.8,
    reviews: 52,
    featured: true,
    title: { en: "Blue Mosque", fa: "مسجد کبود", ps: "آبي جومات" },
    summary: {
      en: "A sample cultural landmark in Mazar-i-Sharif.",
      fa: "نمونه‌ای از یک بنای فرهنگی در مزارشریف.",
      ps: "په مزارشريف کې د يو کلتوري ځای بېلګه.",
    },
    description: {
      en: "Sample fixture content for a notable place of reflection and local heritage. Check current access guidance before visiting.",
      fa: "محتوای نمونه برای مکانی شاخص از تأمل و میراث محلی. پیش از بازدید، راهنمای دسترسی روز را بررسی کنید.",
      ps: "د ځايي میراث او تامل لپاره د يو مهم ځای نمونه محتوا. د لیدنې مخکې د لاسرسي تازه لارښوونې وګورئ.",
    },
    location: { en: "Mazar-i-Sharif", fa: "مزارشریف", ps: "مزارشريف" },
    category: { en: "Cultural landmark", fa: "بنای فرهنگی", ps: "کلتوري نښه" },
    amenities: [
      { en: "Outdoor spaces", fa: "فضای باز", ps: "باندې ځایونه" },
      { en: "Local guides", fa: "راهنمای محلی", ps: "ځايي لارښود" },
    ],
  },
  {
    id: "herat-citadel",
    slug: "herat-citadel",
    kind: "attraction",
    imageTone: "stone",
    rating: 4.7,
    reviews: 41,
    featured: true,
    title: { en: "Herat Citadel", fa: "ارگ هرات", ps: "د هرات کلا" },
    summary: {
      en: "A sample historic stop in Herat.",
      fa: "ایستگاه تاریخی نمونه در هرات.",
      ps: "په هرات کې يو تاريخي نمونه تمځای.",
    },
    description: {
      en: "Sample fixture content for a historic site. Plan visits using current local information.",
      fa: "محتوای نمونه برای یک مکان تاریخی. بازدید را با اطلاعات روز محلی برنامه‌ریزی کنید.",
      ps: "د يو تاريخي ځای لپاره نمونه محتوا. لیدنه د ځايي تازه معلوماتو له مخې پلان کړئ.",
    },
    location: { en: "Herat", fa: "هرات", ps: "هرات" },
    category: { en: "Historic site", fa: "مکان تاریخی", ps: "تاریخي ځای" },
    amenities: [
      { en: "Walking route", fa: "مسیر پیاده‌روی", ps: "د پلي تګ لاره" },
      { en: "Photo point", fa: "نقطه عکاسی", ps: "د انځور ځای" },
    ],
  },
];

export function getListing(kind: ListingKind, slug: string) {
  return (kind === "hotel" ? hotels : attractions).find(
    (listing) => listing.slug === slug,
  );
}
