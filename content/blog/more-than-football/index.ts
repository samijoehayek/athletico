// A short club article: practical advice for players and parents.

import type { Post } from "@/lib/blog/types";
import cover from "@/public/homepage/values.jpg";

const post: Post = {
  slug: "more-than-football",
  title: "More than football: friendships made on the pitch",
  summary: "Team sport teaches children far more than skills: how to win and lose together, and how to be a good teammate.",
  date: "2026-12-10",
  category: "academy",
  cover: { src: cover, alt: "An Athletico team photo with players in blue and white" },
  body: [
    { type: "paragraph", text: "Ask any former player what they remember from their academy years, and the answer is rarely a single goal. It's the people: teammates, coaches and the friendships that last." },
    { type: "heading", text: "What children learn from being part of a team" },
    { type: "list", items: ["Working together towards a shared goal", "Handling a loss, and winning with respect", "Encouraging teammates on hard days", "Turning up for others, not just for themselves"] },
    { type: "paragraph", text: "These lessons follow children into school and beyond. The pitch is often where they first learn them." },
  ],
};

export default post;
