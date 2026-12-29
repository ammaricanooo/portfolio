import type { MetadataRoute } from "next";
import { SITE_URL } from "./lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/assets/"],
        disallow: [
          "/api/",
          "/_next/",
          "/static/",
          "/auth/",
          "/en/admin",
          "/id/admin",
          "/en/signin",
          "/id/signin",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
