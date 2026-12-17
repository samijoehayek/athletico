// app/components/blog/ArticleNav.tsx
//
// The older and newer articles either side of this one. Older sits on the
// left, newer on the right; when only one exists it takes the whole row.

import Link from "next/link";
import type { Post } from "@/lib/blog/types";

type Neighbour = Pick<Post, "slug" | "title">;

export default function ArticleNav({ newer, older }: { newer?: Neighbour; older?: Neighbour }) {
  if (!newer && !older) return null;

  return (
    <nav aria-label="More articles" className="px-6 md:px-12 lg:px-16 pb-16 md:pb-24">
      <div className="max-w-5xl mx-auto grid md:grid-flow-col md:auto-cols-fr border-y border-[#0B3E80]/15 divide-y md:divide-y-0 md:divide-x divide-[#0B3E80]/15">
        {older && <NeighbourLink post={older} direction="older" />}
        {newer && <NeighbourLink post={newer} direction="newer" />}
      </div>
    </nav>
  );
}

function NeighbourLink({ post, direction }: { post: Neighbour; direction: "older" | "newer" }) {
  const newer = direction === "newer";
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group flex flex-col gap-2 py-6 md:py-8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#2B87C8] ${
        newer ? "md:items-end md:text-right md:pl-8" : "md:pr-8"
      }`}
    >
      <span className="font-[family-name:var(--font-outfit)] text-[#2B87C8] text-[11px] font-bold uppercase tracking-[0.18em]">
        {newer ? (
          <>
            Newer <span aria-hidden>→</span>
          </>
        ) : (
          <>
            <span aria-hidden>←</span> Older
          </>
        )}
      </span>
      <span className="text-[#0B3E80] group-hover:text-[#2B87C8] transition-colors font-bold uppercase text-lg md:text-2xl leading-tight hyphens-auto break-words">
        {post.title}
      </span>
    </Link>
  );
}
