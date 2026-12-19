// From the club's five SEO articles (Philippe Matta, 18 December 2026): the
// text as sent, with photos and links to the club's pages and official sources.

import type { Post } from "@/lib/blog/types";
import cover from "@/public/homepage/values.jpg";
import founders from "@/public/team/founders.jpeg";
import sportsCity from "@/public/branches/dbaye.jpg";

const post: Post = {
  slug: "athletico-sc-story-20-years",
  title: "20 Years of Raising Champions: The Story of Athletico SC",
  summary: "Founded in 2006 by parents, Athletico SC is a Lebanese football academy with 2,300+ players. Discover 20 years of raising champions.",
  date: "2026-12-18",
  updated: "2026-12-19",
  category: "club-news",
  keywords: ["Athletico SC", "football academy Lebanon", "Athletico history", "kids football Beirut"],
  cover: { src: cover, alt: "Athletico SC players in their blue and white kits, together for a team photo" },
  featured: true,
  body: [
    { type: "paragraph", text: "**Athletico Sports Club (Athletico SC) is an independent Lebanese football academy founded in 2006 by parents, for their children.** Twenty years later, Athletico SC trains more than 2,300 boys and girls from age 4, with 90+ coaches, 10 branches and its own Sports City in Dbayeh." },
    { type: "heading", text: "How did Athletico SC start?" },
    { type: "paragraph", text: "Athletico SC started in 2006 as a club built by parents who wanted a serious, safe place for their own kids to play football. That family spirit still guides every decision: every player is treated like one of our own children." },
    {
      type: "image",
      photo: { src: founders, alt: "Athletico's founders: Nadim Ghattas, Robert Paoli and René Matta" },
    },
    { type: "heading", text: "How has Athletico SC grown since 2006?" },
    { type: "paragraph", text: "From one group of kids, Athletico SC grew into one of Lebanon's leading football academies:" },
    {
      type: "list",
      items: [
        "2,300+ players, boys and girls, from age 4",
        "90+ coaches working under one unified methodology",
        "[10 branches across Metn and Beirut](/contact#branches), plus school programs at Champville and Lycée National Choueifat",
        "Athletico Sports City in Dbayeh: an 11-a-side pitch, padel, tennis, basketball, gym, spa and cafeteria",
        "An [official partnership with Olympique Lyonnais](/blog/athletico-olympique-lyonnais-partnership) since 2011",
      ],
    },
    {
      type: "image",
      photo: { src: sportsCity, alt: "The 11-a-side pitch at Athletico Sports City in Dbayeh, seen from above" },
      caption: "Athletico Sports City in Dbayeh.",
    },
    { type: "heading", text: "What has Athletico SC achieved on the pitch?" },
    { type: "paragraph", text: "Athletico SC has won [14 official Lebanese titles](/achievements) across youth age groups, produced 50+ national team call-ups and seen 20+ players turn professional. The senior team, built mostly on homegrown players, was promoted to Division 3." },
    { type: "heading", text: "What does \"20 Years of Raising Champions\" mean?" },
    { type: "paragraph", text: "For Athletico SC, a champion isn't only the player who lifts a trophy. It's the child who learns discipline, respect and teamwork, and keeps those values for life. That is why the [alumni](/alumni) say: **Once Athletico, Always Athletico.**" },
    {
      type: "faq",
      items: [
        {
          question: "When was Athletico SC founded?",
          answer: "In 2006, by parents, for their children.",
        },
        {
          question: "How many players does Athletico SC have?",
          answer: "More than 2,300 boys and girls, from age 4.",
        },
        {
          question: "Where is Athletico SC based?",
          answer: "Its headquarters is Athletico Sports City in Dbayeh, Lebanon, with [branches across Metn and Beirut](/contact#branches).",
        },
        {
          question: "Is Athletico SC affiliated with any political or religious group?",
          answer: "No. Athletico SC is fully independent and open to all children.",
        },
      ],
    },
  ],
};

export default post;
