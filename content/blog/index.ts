// content/blog/index.ts
//
// Every article on the blog. To publish one, add its folder next to this file
// and its import below (docs/BLOG.md walks through it). Order doesn't matter:
// the blog sorts by date.

import type { Post } from "@/lib/blog/types";
import moreThanFootball from "./more-than-football";
import restAndRecovery from "./rest-and-recovery";
import sampleArticle from "./sample-article";
import supportingFromTheSideline from "./supporting-from-the-sideline";
import warmUpThatHalvesInjuries from "./warm-up-that-halves-injuries";
import whatToPackForTraining from "./what-to-pack-for-training";
import yourFirstTournament from "./your-first-tournament";

export const POSTS: Post[] = [
  warmUpThatHalvesInjuries,
  restAndRecovery,
  moreThanFootball,
  yourFirstTournament,
  supportingFromTheSideline,
  whatToPackForTraining,
  sampleArticle,
];
