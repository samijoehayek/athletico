// app/components/blog/FeaturedPost.tsx
//
// The featured article at the top of the blog page: photo beside the text from
// tablet up, stacked on phones. The whole block is a single link.

import Image from "next/image";
import Link from "next/link";
import { categoryLabel } from "@/lib/blog/categories";
import { formatDate } from "@/lib/blog/format";
import type { PostSummary } from "@/lib/blog/types";

export default function FeaturedPost({ post }: { post: PostSummary }) {
  return (
    <section className="w-full bg-[#F1EAEA] px-6 md:px-12 lg:px-16 pt-12 md:pt-16">
      <div className="max-w-screen-2xl mx-auto pb-12 md:pb-16 border-b border-[#0B3E80]/15">
        <Link
          href={`/blog/${post.slug}`}
          className="group grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 md:gap-8 lg:gap-12 md:items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2B87C8]"
        >
          <div className="relative w-full overflow-hidden bg-[#e3e9f2] aspect-[3/2] lg:col-span-7">
            <Image
              src={post.cover.src}
              alt={post.cover.alt}
              fill
              sizes="(max-width: 767px) 100vw, 60vw"
              priority
              placeholder="blur"
              className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
            />
          </div>

          <div className="min-w-0 flex flex-col lg:col-span-5">
            <p className="text-[#2B87C8] text-[11px] font-bold uppercase tracking-[0.18em] mb-3">
              {categoryLabel(post.category)}
            </p>
            <h2 className="text-[#0B3E80] group-hover:text-[#2B87C8] transition-colors font-extrabold uppercase text-3xl lg:text-5xl leading-[0.95] break-words mb-4">
              {post.title}
            </h2>
            <p className="text-[#0B3E80]/70 text-base md:text-lg leading-relaxed mb-4">{post.summary}</p>
            <p className="text-[#0B3E80]/45 text-xs uppercase tracking-widest mb-6 md:mb-8">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span className="mx-2" aria-hidden>
                ·
              </span>
              {post.readingMinutes} min read
            </p>
            <span className="inline-flex items-center gap-3 w-fit bg-[#0B3E80] group-hover:bg-[#2B87C8] text-white font-bold uppercase text-sm tracking-wider px-8 py-4 transition-colors">
              Read article
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
