// app/blog/page.tsx
// The blog's front page, built once at deploy time: the featured article,
// then every article with a category filter.

import type { Metadata } from "next";
import Footer from "../components/Footer";
import BlogHero from "../components/blog/BlogHero";
import FeaturedPost from "../components/blog/FeaturedPost";
import BlogIndex from "../components/blog/BlogIndex";
import { getFeatured, getPosts, toSummary } from "@/lib/blog/posts";

export const metadata: Metadata = {
  title: "Blog — Athletico Sports Club",
  description:
    "News, tournament results, academy stories and announcements from Athletico Sports Club.",
  openGraph: {
    title: "Athletico Blog",
    description: "News, results and stories from across the club.",
    type: "website",
  },
};

export default function BlogPage() {
  const posts = getPosts().map(toSummary);
  const featuredPost = getFeatured();
  const featured = featuredPost ? toSummary(featuredPost) : undefined;

  return (
    <main className="bg-[#F1EAEA] min-h-screen">
      <BlogHero />
      {featured && <FeaturedPost post={featured} />}
      <BlogIndex posts={posts} featuredSlug={featured?.slug} />
      <Footer />
    </main>
  );
}
