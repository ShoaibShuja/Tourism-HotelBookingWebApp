import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

const locales = ["en", "fa", "ps"];
const publicPaths = ["", "/hotels", "/attractions", "/contact"];

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap((locale) =>
    publicPaths.map((path) => ({
      url: new URL(`/${locale}${path}`, siteUrl).toString(),
      lastModified: new Date(),
      changeFrequency: path ? "weekly" : "daily",
      priority: path ? 0.7 : 1,
    })),
  );
}
