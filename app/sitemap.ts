// app/sitemap.ts
//
// /sitemap.xml: every public page, product and article, for search engines.
// Built with the site, so a new article is listed as soon as it's published.

import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog/posts";
import { SITE_URL } from "@/lib/site";
import { ALL_PRODUCTS } from "@/lib/store/catalog";

const PAGES = [
  "/",
  "/inside-athletico",
  "/team",
  "/olympique-lyonnais",
  "/achievements",
  "/alumni",
  "/contact",
  "/store",
  "/store/info",
  "/terms",
  "/blog",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...ALL_PRODUCTS.map((product) => ({ url: `${SITE_URL}/store/${product.slug}` })),
    ...getPosts().map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.updated ?? post.date,
      images: [`${SITE_URL}${post.cover.src.src}`],
    })),
  ];
}
