// From the club's five SEO articles (Philippe Matta, 18 December 2026): the
// text as sent, with photos and links to the club's pages and official sources.

import type { Post } from "@/lib/blog/types";
import cover from "@/public/homepage/footer-main.jpg";
import champville from "@/public/branches/dik-el-mahdi.jpg";
import choueifat from "@/public/branches/lycee-national-choueifat.jpg";

const post: Post = {
  slug: "athletico-impact-lebanon-foundation",
  title: "More Than Football: Athletico SC's Impact in Lebanon",
  summary: "350+ players on financial aid, 50+ national team call-ups, an independent club open to all: how Athletico SC gives back to Lebanon through football.",
  date: "2026-12-18",
  updated: "2026-12-19",
  category: "club-news",
  keywords: ["football financial aid Lebanon", "Athletico Foundation", "youth sports Lebanon", "kids football community Beirut"],
  cover: { src: cover, alt: "Athletico SC players and coaches gathered together on the pitch" },
  body: [
    { type: "paragraph", text: "**Athletico SC's impact in Lebanon goes beyond trophies: through the Athletico Foundation, more than 350 players receive financial aid so that money never stops a child from playing.** [For 20 years](/blog/athletico-sc-story-20-years), the club has given Lebanese children a safe, independent place to grow through football." },
    { type: "heading", text: "What is the Athletico Foundation?" },
    { type: "paragraph", text: "The Athletico Foundation is Athletico SC's financial aid program. Each family's situation is handled case by case, with one goal: keep the child on the pitch. Today, 350+ players benefit from it." },
    { type: "heading", text: "Why does independence matter?" },
    { type: "paragraph", text: "Athletico SC has no political, religious or external affiliation. Every child is welcome, whatever their background. On the pitch, what counts is effort and attitude." },
    { type: "heading", text: "How does Athletico SC develop players for Lebanese football?" },
    { type: "paragraph", text: "Athletico SC has produced 50+ national team call-ups and 20+ professional players. Its senior team, made up mostly of homegrown players, earned promotion to Division 3, proof that a youth pathway can feed senior football in Lebanon." },
    { type: "heading", text: "How does Athletico SC bring people together?" },
    { type: "paragraph", text: "Especially in difficult times, it's always a joy to come together around the game we love. Athletico Sports City in Dbayeh hosts tournaments, community days and monthly coaches' workshops, and Athletico SC runs school programs at [Champville and Lycée National Choueifat](/contact#branches)." },
    {
      type: "gallery",
      photos: [
        { src: champville, alt: "The pitch at Champville, Dik el Mahdi" },
        { src: choueifat, alt: "The pitch at Lycée National Choueifat, seen from above" },
      ],
      caption: "School programs at Champville and Lycée National Choueifat.",
    },
    {
      type: "faq",
      items: [
        {
          question: "Does Athletico SC offer financial aid?",
          answer: "Yes, 350+ players are supported through the Athletico Foundation.",
        },
        {
          question: "Is Athletico SC open to all children?",
          answer: "Yes. It is independent and welcomes all children from age 4.",
        },
        {
          question: "How many Athletico SC players have reached the national team?",
          answer: "More than 50 national team call-ups.",
        },
        {
          question: "Does Athletico SC work with schools?",
          answer: "Yes, including Champville and Lycée National Choueifat.",
        },
      ],
    },
  ],
};

export default post;
