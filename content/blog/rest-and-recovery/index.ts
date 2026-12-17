// A short club article: practical advice for players and parents.

import type { Post } from "@/lib/blog/types";
import cover from "@/public/homepage/created-with-an-idea.jpg";

const post: Post = {
  slug: "rest-and-recovery",
  title: "Rest and recovery: the training nobody sees",
  summary: "Getting better at football doesn't only happen on the pitch. Sleep, rest days and good food are where the body catches up.",
  date: "2026-12-13",
  category: "academy",
  cover: { src: cover, alt: "Athletico players in blue during a session" },
  body: [
    { type: "paragraph", text: "Training makes players tired; rest is where they get stronger. Young players who recover well keep improving and stay injury-free longer." },
    { type: "heading", text: "Three habits that help recovery" },
    { type: "list", items: ["**Sleep:** a regular bedtime, with screens off before sleep", "**Rest days:** time off between busy sessions lets muscles recover", "**Food and water:** a proper meal after training, and water through the day"] },
    { type: "paragraph", text: "If your child seems tired, sore or less keen than usual, a little extra rest is often the best training they can do. Mention it to their coach too." },
  ],
};

export default post;
