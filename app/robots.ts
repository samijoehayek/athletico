// app/robots.ts
//
// /robots.txt. Order pages are kept out of search engines because their links
// carry a private token.

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/store/order/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
