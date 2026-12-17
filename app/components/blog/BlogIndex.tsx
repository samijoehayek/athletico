"use client";

// app/components/blog/BlogIndex.tsx
//
// The article list under the featured article: category chips, then the cards
// nine at a time. It receives summaries only, never lib/blog/posts.ts, so the
// articles' bodies stay out of the browser.

import { useState } from "react";
import { CATEGORIES, type CategoryId } from "@/lib/blog/categories";
import type { PostSummary } from "@/lib/blog/types";
import PostCard from "./PostCard";

const PAGE = 9;

const FILTERS: { id: CategoryId | "all"; label: string }[] = [{ id: "all", label: "All" }, ...CATEGORIES];

export default function BlogIndex({
  posts,
  featuredSlug,
}: {
  posts: PostSummary[];
  /** Left out of the "All" grid, since it already sits above it. */
  featuredSlug?: string;
}) {
  const [active, setActive] = useState<CategoryId | "all">("all");
  const [limit, setLimit] = useState(PAGE);

  if (posts.length === 0) {
    return (
      <section className="w-full bg-[#F1EAEA] px-6 md:px-12 lg:px-16 py-14 md:py-20">
        <div className="max-w-screen-2xl mx-auto">
          <p className="text-[#0B3E80]/70 text-base md:text-lg">The first articles are on their way.</p>
        </div>
      </section>
    );
  }

  // A single article is already on the page as the featured one.
  if (posts.length === 1) return null;

  const inSection = active === "all" ? posts : posts.filter((p) => p.category === active);
  const grid = active === "all" ? posts.filter((p) => p.slug !== featuredSlug) : inSection;
  const shown = grid.slice(0, limit);

  const select = (id: CategoryId | "all") => {
    setActive(id);
    setLimit(PAGE);
  };

  return (
    <section className="w-full bg-[#F1EAEA] px-6 md:px-12 lg:px-16 py-12 md:py-16">
      <div className="max-w-screen-2xl mx-auto">
        <h2 className="sr-only">All articles</h2>

        <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-10 md:mb-12">
          {FILTERS.map((c) => {
            const isActive = c.id === active;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => select(c.id)}
                aria-pressed={isActive}
                className={`min-h-11 px-5 py-2.5 text-xs md:text-sm font-bold uppercase tracking-wider border transition-all ${
                  isActive
                    ? "bg-[#0B3E80] text-white border-[#0B3E80]"
                    : "bg-transparent text-[#0B3E80] border-[#0B3E80]/30 hover:border-[#0B3E80] hover:bg-[#0B3E80]/5"
                }`}
              >
                {c.label}
              </button>
            );
          })}
          <span className="ml-auto text-[#0B3E80]/50 text-xs uppercase tracking-widest">
            {inSection.length} {inSection.length === 1 ? "article" : "articles"}
          </span>
        </div>

        {active !== "all" && grid.length === 0 && (
          <p className="text-[#0B3E80]/70 text-base md:text-lg">No articles in this section yet.</p>
        )}

        {shown.length > 0 && (
          <div
            key={active}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-14"
          >
            {shown.map((post, i) => (
              <div
                key={post.slug}
                className="motion-safe:animate-[fadeInUp_0.45s_ease-out_both]"
                // Cards added by "Load more" stagger from the start of their own batch.
                style={{ animationDelay: `${Math.min(i % PAGE, 7) * 45}ms` }}
              >
                <PostCard post={post} />
              </div>
            ))}
          </div>
        )}

        {grid.length > limit && (
          <div className="flex justify-center mt-12 md:mt-16">
            <button
              type="button"
              onClick={() => setLimit((n) => n + PAGE)}
              className="px-8 py-4 border-2 border-[#0B3E80] text-[#0B3E80] hover:bg-[#0B3E80] hover:text-white font-bold uppercase text-sm tracking-[0.14em] transition-colors"
            >
              Load more
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
