// content/blog/index.ts
//
// Every article on the blog. To publish one, add its folder next to this file
// and its import below (docs/BLOG.md walks through it). Order doesn't matter:
// the blog sorts by date.

import type { Post } from "@/lib/blog/types";
import athleticoImpactLebanonFoundation from "./athletico-impact-lebanon-foundation";
import athleticoOlympiqueLyonnaisPartnership from "./athletico-olympique-lyonnais-partnership";
import athleticoScSponsorsPartners from "./athletico-sc-sponsors-partners";
import athleticoScStory20Years from "./athletico-sc-story-20-years";
import howToChooseFootballAcademyLebanon from "./how-to-choose-football-academy-lebanon";
import sampleArticle from "./sample-article";

export const POSTS: Post[] = [
  athleticoScStory20Years,
  howToChooseFootballAcademyLebanon,
  athleticoOlympiqueLyonnaisPartnership,
  athleticoImpactLebanonFoundation,
  athleticoScSponsorsPartners,
  sampleArticle,
];
