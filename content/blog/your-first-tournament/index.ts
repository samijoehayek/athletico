// A short club article: practical advice for players and parents.

import type { Post } from "@/lib/blog/types";
import cover from "@/public/homepage/main.jpg";

const post: Post = {
  slug: "your-first-tournament",
  title: "Getting ready for your first tournament",
  summary: "Tournaments mean several short games in one day. A little preparation keeps young players fresh from the first match to the last.",
  date: "2026-12-08",
  category: "tournaments",
  cover: { src: cover, alt: "Athletico players celebrating a goal at a tournament" },
  body: [
    { type: "paragraph", text: "A first tournament is exciting: new teams, a busy schedule and a full day of football. Planning ahead helps your child enjoy every game." },
    { type: "heading", text: "The day before" },
    { type: "list", items: ["Pack the kit bag and check the boots", "Plan the journey and arrival time", "Get an early night"] },
    { type: "heading", text: "On the day" },
    { type: "list", items: ["Eat a light breakfast a few hours before the first game", "Keep drinking water between games", "Bring snacks that are easy to eat, like fruit or sandwiches", "Stay in the shade between games when it's hot"] },
    { type: "paragraph", text: "Most of all, remind them that tournaments are about playing, learning and enjoying the day with their teammates." },
  ],
};

export default post;
