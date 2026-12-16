// app/components/blog/ArticleHeader.tsx
//
// The top of an article: breadcrumb, category, title, summary as a standfirst,
// the meta line, then the cover photo across the article's full width.

import Image from "next/image";
import Link from "next/link";
import { categoryLabel } from "@/lib/blog/categories";
import { formatDate } from "@/lib/blog/format";
import type { Post } from "@/lib/blog/types";

export default function ArticleHeader({ post, readingMinutes }: { post: Post; readingMinutes: number }) {
  const category = categoryLabel(post.category);

  return (
    <header className="px-6 md:px-12 lg:px-16 pt-8 md:pt-12">
      <div className="max-w-5xl mx-auto">
        <nav aria-label="Breadcrumb" className="mb-8 md:mb-10 text-xs uppercase tracking-widest text-[#0B3E80]/50">
          <Link
            href="/blog"
            className="inline-block py-3.5 -my-3.5 hover:text-[#0B3E80] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B87C8]"
          >
            Blog
          </Link>
          <span className="mx-2" aria-hidden>
            /
          </span>
          <span className="text-[#0B3E80]/80">{category}</span>
        </nav>

        <p className="text-[#2B87C8] text-[11px] font-bold uppercase tracking-[0.18em] mb-4">{category}</p>
        <h1 className="max-w-4xl text-[#0B3E80] font-extrabold uppercase text-[2rem] sm:text-5xl lg:text-6xl leading-[0.95] tracking-tight hyphens-auto break-words">
          {post.title}
        </h1>
        <p className="max-w-2xl mt-5 md:mt-6 text-[#0B3E80]/70 text-lg md:text-xl leading-snug">{post.summary}</p>
        <p className="mt-6 text-[#0B3E80]/55 text-xs uppercase tracking-widest leading-relaxed">
          {post.author ?? "Athletico Sports Club"}
          <span className="mx-2" aria-hidden>
            ·
          </span>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span className="mx-2" aria-hidden>
            ·
          </span>
          {readingMinutes} min read
        </p>

        <div className="relative mt-8 md:mt-10 aspect-[3/2] overflow-hidden bg-[#e3e9f2]">
          <Image
            src={post.cover.src}
            alt={post.cover.alt}
            fill
            priority
            placeholder="blur"
            sizes="(max-width: 1088px) 100vw, 1024px"
            className="object-cover"
          />
        </div>
      </div>
    </header>
  );
}
