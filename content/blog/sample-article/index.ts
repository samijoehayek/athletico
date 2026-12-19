// A draft that uses every building block once: the template for new articles
// and the page to check the blog's design against. Drafts never reach the live
// site. Its photos are the site's own, so it carries none of its own.

import type { Post } from "@/lib/blog/types";
import football from "@/public/homepage/football.jpeg";
import main from "@/public/homepage/main.jpg";
import mission from "@/public/homepage/mission.jpg";
import values from "@/public/homepage/values.jpg";
import foundersPhoto from "@/public/team/founders.jpeg";

const post: Post = {
  slug: "sample-article",
  title: "Sample article: every building block",
  summary:
    "A draft that shows each part an article can use: text, headings, lists, photos, a gallery, a quote, a score, key figures and videos.",
  date: "2026-12-16",
  category: "club-news",
  cover: { src: main, alt: "Athletico players on the pitch" },
  draft: true,
  body: [
    {
      type: "paragraph",
      text: "This draft is the template for new articles. Each block below appears once, so the whole design can be checked on one page. Text can carry **bold words** and [links to other pages](/store).",
    },
    { type: "heading", text: "A heading splits the article into parts" },
    {
      type: "paragraph",
      text: "Paragraphs stay short on the page. A long report reads better as several paragraphs with a heading every few of them.",
    },
    {
      type: "list",
      items: [
        "Lists work for line-ups, schedules and what to bring",
        "Each item is one line of text",
        "They can be numbered instead",
      ],
    },
    {
      type: "image",
      photo: { src: football, alt: "A football match at an Athletico branch" },
      caption: "A photo can have a caption under it.",
    },
    {
      type: "score",
      home: { team: "Athletico", score: 2 },
      away: { team: "Liverpool FC", score: 0 },
      label: "Elite Neon Cup · Semi-final",
    },
    {
      type: "stats",
      items: [
        { value: "10", label: "branches across Lebanon" },
        { value: "2300+", label: "players" },
        { value: "90+", label: "FIFA-certified coaches" },
      ],
    },
    {
      type: "quote",
      text: "A quote stands out from the text around it, with the name of the person who said it.",
      by: "Name, role at the club",
    },
    {
      type: "gallery",
      photos: [
        { src: mission, alt: "Players training" },
        { src: values, alt: "The team together" },
        { src: foundersPhoto, alt: "The club's founders" },
        { src: football, alt: "A match in progress" },
      ],
      caption: "A gallery groups several photos from the same day.",
    },
    { type: "heading", text: "Videos" },
    {
      type: "video",
      provider: "youtube",
      id: "yb9A3cTLRvY",
      title: "Athletico SC featured on OLTV",
    },
    {
      type: "video",
      provider: "instagram",
      id: "DcePPf1DaCv",
      title: "This week's training schedules",
    },
    {
      type: "list",
      ordered: true,
      items: ["A numbered list", "Counts its items", "In order"],
    },
  ],
};

export default post;
