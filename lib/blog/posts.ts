// lib/blog/posts.ts
//
// Every read of the blog goes through here. Articles are built into static
// pages when the site is published, so these run at build time, not per visit.

import { POSTS } from "@/content/blog";
import type { Block, Post, PostSummary } from "./types";

/** Drafts are left out of the live site only, so they can be checked on a preview. */
const SHOW_DRAFTS = process.env.VERCEL_ENV !== "production";

const WORDS_PER_MINUTE = 200;

/** Published articles, newest first. */
export function getPosts(): Post[] {
  return POSTS.filter((p) => SHOW_DRAFTS || !p.draft).sort(
    (a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title),
  );
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug);
}

/** The newest article marked `featured`, or else the newest article. */
export function getFeatured(): Post | undefined {
  const posts = getPosts();
  return posts.find((p) => p.featured) ?? posts[0];
}

export function getLatest(count: number): Post[] {
  return getPosts().slice(0, count);
}

/** The articles either side of this one in time. */
export function getAdjacent(slug: string): { newer?: Post; older?: Post } {
  const posts = getPosts();
  const i = posts.findIndex((p) => p.slug === slug);
  if (i === -1) return {};
  return { newer: posts[i - 1], older: posts[i + 1] };
}

/** Same section first, newest first, then the newest of the rest. */
export function getRelated(slug: string, count = 3): Post[] {
  const post = getPost(slug);
  if (!post) return [];
  const others = getPosts().filter((p) => p.slug !== slug);
  const sameCategory = others.filter((p) => p.category === post.category);
  const rest = others.filter((p) => p.category !== post.category);
  return [...sameCategory, ...rest].slice(0, count);
}

export function readingMinutes(post: Post): number {
  const words = post.body.map(blockText).join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function toSummary(post: Post): PostSummary {
  return {
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    date: post.date,
    category: post.category,
    cover: post.cover,
    readingMinutes: readingMinutes(post),
  };
}

function blockText(block: Block): string {
  switch (block.type) {
    case "paragraph":
    case "heading":
    case "quote":
      return block.text;
    case "list":
      return block.items.join(" ");
    case "image":
    case "gallery":
      return block.caption ?? "";
    case "faq":
      return block.items.map((q) => `${q.question} ${q.answer}`).join(" ");
    default:
      return "";
  }
}
