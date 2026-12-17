// app/components/blog/RelatedPosts.tsx
//
// "More from the club" at the end of an article, in the store's "You might
// also like" layout. Hidden when there is nothing else to read.

import type { PostSummary } from "@/lib/blog/types";
import PostCard from "./PostCard";

export default function RelatedPosts({ posts }: { posts: PostSummary[] }) {
  if (posts.length === 0) return null;

  return (
    <section className="w-full bg-[#F1EAEA] px-6 md:px-12 lg:px-16 pb-16 md:pb-24">
      <div className="max-w-screen-2xl mx-auto">
        <h2 className="text-[#0B3E80] font-extrabold uppercase text-2xl md:text-3xl mb-8 pt-10 border-t border-[#0B3E80]/15">
          More from the club
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-y-10 md:gap-x-6">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
