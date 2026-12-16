// content/blog/index.ts
//
// Every article on the blog. To publish one, add its folder next to this file
// and its import below (docs/BLOG.md walks through it). Order doesn't matter:
// the blog sorts by date.

import type { Post } from "@/lib/blog/types";
import sampleArticle from "./sample-article";

export const POSTS: Post[] = [sampleArticle];
