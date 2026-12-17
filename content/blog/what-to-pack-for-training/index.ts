// A short club article: practical advice for players and parents.

import type { Post } from "@/lib/blog/types";
import cover from "@/public/activities/football-wordmark.jpg";

const post: Post = {
  slug: "what-to-pack-for-training",
  title: "What to pack for training day",
  summary: "A simple checklist for the night before training, so nothing gets forgotten at the door.",
  date: "2026-12-03",
  category: "club-news",
  cover: { src: cover, alt: "Football boots next to a ball on the pitch" },
  body: [
    { type: "paragraph", text: "A good session starts before anyone reaches the pitch. Packing the bag the night before saves the rush, and means your child arrives ready to play." },
    { type: "heading", text: "The essentials" },
    { type: "list", items: ["Football boots that suit the pitch, and trainers for the journey", "Shin pads, every session", "A full water bottle", "The training kit, plus a spare top for colder evenings", "A small towel"] },
    { type: "heading", text: "Worth adding" },
    { type: "list", items: ["A light snack for after training", "A plastic bag for muddy boots", "A jacket for the walk back to the car"] },
    { type: "paragraph", text: "**Tip:** write your child's name on their bottle and boots. Lost property fills up fast, and named items always find their way home." },
  ],
};

export default post;
