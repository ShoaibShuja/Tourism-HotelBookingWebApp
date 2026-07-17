import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/en/account",
          "/fa/account",
          "/ps/account",
          "/en/admin",
          "/fa/admin",
          "/ps/admin",
          "/en/auth",
          "/fa/auth",
          "/ps/auth",
        ],
      },
    ],
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  };
}
