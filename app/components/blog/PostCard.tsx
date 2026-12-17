// app/components/blog/PostCard.tsx
//
// The one card for an article, wherever articles are listed: the blog page,
// "More from the club" and the home page. Same hover language as the store
// cards: square corners, the photo scaling over 700ms, the white arrow badge.

import Image from "next/image";
import Link from "next/link";
import { categoryLabel } from "@/lib/blog/categories";
import { formatDate } from "@/lib/blog/format";
import type { PostSummary } from "@/lib/blog/types";

export default function PostCard({
  post,
  priority = false,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
}: {
  post: PostSummary;
  priority?: boolean;
  /** How wide the card is at each screen size, so phones download a small photo. */
  sizes?: string;
}) {
  return (
    <article className="group relative flex flex-col">
      <div className="relative w-full overflow-hidden bg-[#e3e9f2] aspect-[3/2]">
        <Image
          src={post.cover.src}
          alt={post.cover.alt}
          fill
          sizes={sizes}
          priority={priority}
          placeholder="blur"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute top-0 right-0 w-10 h-10 md:w-12 md:h-12 bg-white flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0B3E80" strokeWidth="2" aria-hidden>
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
          </svg>
        </div>
      </div>

      <div className="pt-4 flex flex-col gap-2">
        <p className="text-[#2B87C8] text-[11px] font-bold uppercase tracking-[0.18em]">
          {categoryLabel(post.category)}
        </p>
        <h3 className="text-[#0B3E80] text-lg md:text-xl font-bold uppercase leading-tight">
          {/* The link covers the whole card; the title is its accessible name. */}
          <Link
            href={`/blog/${post.slug}`}
            className="after:absolute after:inset-0 group-hover:text-[#2B87C8] transition-colors focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-[#2B87C8]"
          >
            {post.title}
          </Link>
        </h3>
        <p className="text-[#0B3E80]/65 text-sm leading-relaxed line-clamp-3">{post.summary}</p>
        <p className="text-[#0B3E80]/45 text-xs uppercase tracking-widest">
          <time dateTime={post.date} className="whitespace-nowrap">
            {formatDate(post.date)}
          </time>
          <span className="mx-2" aria-hidden>
            ·
          </span>
          <span className="whitespace-nowrap">{post.readingMinutes} min read</span>
        </p>
      </div>
    </article>
  );
}
