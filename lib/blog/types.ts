// lib/blog/types.ts
//
// The shape of a blog article. Articles are TypeScript files in content/blog
// (see docs/BLOG.md), so a missing field or a mistyped block fails the build
// instead of reaching the website.

import type { StaticImageData } from "next/image";
import type { CategoryId } from "./categories";

/** A photo, imported from its file so the build knows its size. */
export interface Photo {
  src: StaticImageData;
  /** Describes the photo for screen readers and search engines. */
  alt: string;
}

/**
 * The building blocks of an article body. Text in `paragraph`, `list` and
 * `quote` accepts two inline marks: **bold** and [a link](https://…).
 */
export type Block =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "image"; photo: Photo; caption?: string }
  | { type: "gallery"; photos: Photo[]; caption?: string }
  | { type: "quote"; text: string; by?: string }
  /** A match result. */
  | {
      type: "score";
      home: { team: string; score: number };
      away: { team: string; score: number };
      /** Competition, round or date, e.g. "U14 League · Final". */
      label?: string;
    }
  /** Key figures, e.g. { value: "120", label: "players at the camp" }. Two to four read best. */
  | { type: "stats"; items: { value: string; label: string }[] }
  /** The id is the part of the link after watch?v= (YouTube) or /p/ or /reel/ (Instagram). */
  | { type: "video"; provider: "youtube" | "instagram"; id: string; title: string }
  /**
   * Questions and answers, under a "Frequently asked questions" heading. Also
   * given to Google and AI search as FAQ data. Answers accept **bold** and links.
   */
  | { type: "faq"; items: { question: string; answer: string }[] };

export interface Post {
  /** The article's address: /blog/<slug>. Lowercase words joined by hyphens. */
  slug: string;
  title: string;
  /** One or two sentences: shown on cards, in Google results and in share previews. */
  summary: string;
  /** Publication date, YYYY-MM-DD. */
  date: string;
  /** Set when an article is corrected after publication, YYYY-MM-DD. */
  updated?: string;
  category: CategoryId;
  /** The searches the article is written for, e.g. "football academy Lebanon". */
  keywords?: string[];
  /** Shown under the title. Defaults to the club. */
  author?: string;
  cover: Photo;
  /** Puts the article at the top of the blog page. The newest featured article wins. */
  featured?: boolean;
  /** Drafts show on previews and local machines, never on the live site. */
  draft?: boolean;
  body: Block[];
}

/** What a card needs: everything but the body, so lists never carry whole articles. */
export interface PostSummary {
  slug: string;
  title: string;
  summary: string;
  date: string;
  category: CategoryId;
  cover: Photo;
  readingMinutes: number;
}
