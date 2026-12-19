// app/components/blog/LatestNews.tsx
//
// "Latest news" on the home page: the three newest articles. A server
// component, so only the three cards reach the browser, never the articles.

import Link from "next/link";
import PostCard from "./PostCard";
import { getLatest, toSummary } from "@/lib/blog/posts";

export default function LatestNews() {
  const posts = getLatest(3).map(toSummary);
  if (posts.length === 0) return null;

  return (
    <section className="w-full bg-[#F1EAEA] px-6 md:px-12 lg:px-16 pb-12 md:pb-16 lg:pb-20">
      <div className="max-w-screen-2xl mx-auto pt-12 md:pt-16 lg:pt-20 border-t border-[#0B3E80]/15">
        <h2 className="text-[28px] sm:text-[32px] lg:text-[45px] font-bold text-[#0B3E80] uppercase mb-8 md:mb-10 text-center">
          Latest news
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-y-10 md:gap-x-6">
          {posts.map((post) => (
            <PostCard
              key={post.slug}
              post={post}
              sizes="(max-width: 767px) 100vw, (max-width: 1536px) 33vw, 500px"
            />
          ))}
        </div>

        <div className="mt-10 md:mt-14 flex justify-center">
          <Link
            href="/blog"
            className="inline-flex items-center gap-3 border border-[#0B3E80] text-[#0B3E80] px-6 py-3 font-bold uppercase text-sm tracking-wider transition-colors hover:bg-[#2B87C8] hover:border-[#2B87C8] hover:text-white"
          >
            All articles
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
