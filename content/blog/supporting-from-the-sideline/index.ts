// A short club article: practical advice for players and parents.

import type { Post } from "@/lib/blog/types";
import cover from "@/public/homepage/mission.jpg";

const post: Post = {
  slug: "supporting-from-the-sideline",
  title: "How to support your child from the sideline",
  summary: "Encouragement from the sideline makes a big difference. A few habits help children enjoy the game and keep learning.",
  date: "2026-12-05",
  category: "club-news",
  cover: { src: cover, alt: "Young Athletico players celebrating together" },
  body: [
    { type: "paragraph", text: "Parents are a big part of every match day. How you cheer shapes how your child feels about the game, long after the final whistle." },
    { type: "heading", text: "Habits that help" },
    { type: "list", items: ["Cheer effort and teamwork, not just goals", "Leave the coaching to the coaches, so players hear one voice", "Applaud good play from both teams", "Keep it positive after a loss: ask what they enjoyed"] },
    { type: "quote", text: "Children play their best when they feel free to make mistakes." },
    { type: "paragraph", text: "The car ride home matters too. Let your child talk about the game first, and listen more than you advise." },
  ],
};

export default post;
