// From the club's five SEO articles (Philippe Matta, 18 December 2026): the
// text as sent, with photos and links to the club's pages and official sources.

import type { Post } from "@/lib/blog/types";
import cover from "@/public/homepage/mission.jpg";
import pitch from "@/public/activities/football-wordmark.jpg";
import matchDay from "@/public/homepage/created-with-an-idea.jpg";

const post: Post = {
  slug: "how-to-choose-football-academy-lebanon",
  title: "How to Choose the Right Football Academy for Your Child in Lebanon",
  summary: "Coaches, safety, pitches, pathway and values: a parent's checklist for choosing a football academy in Lebanon, and how Athletico SC answers it.",
  date: "2026-12-18",
  updated: "2026-12-19",
  category: "academy",
  keywords: ["best football academy Lebanon", "football academy for kids Beirut", "football training Metn", "choose football academy"],
  cover: { src: cover, alt: "Young Athletico SC players celebrating together on the pitch" },
  body: [
    { type: "paragraph", text: "**The right football academy for your child is one with qualified coaches, safe facilities, a clear development method, real chances to compete, and values you share.** Here is a simple checklist any parent in Lebanon can use, and how Athletico SC answers each point." },
    { type: "heading", text: "1. Who are the coaches?" },
    { type: "paragraph", text: "Ask how many coaches there are, what their background is, and whether they keep learning. Athletico SC has 90+ coaches, mostly ex-players with coaching diplomas. They follow one unified methodology across every branch and meet every month at an all-coaches workshop led by the technical director." },
    { type: "heading", text: "2. Is it safe?" },
    { type: "paragraph", text: "Look at the pitches, the equipment and medical support. Athletico SC trains on FIFA-approved artificial grass, uses cushioned goalposts for young players, and has a team of physiotherapists focused on injury prevention and recovery." },
    {
      type: "image",
      photo: { src: pitch, alt: "A player's boot and a ball on artificial grass" },
    },
    { type: "heading", text: "3. Is there a real development method?" },
    { type: "paragraph", text: "Good academies develop the whole player: technical, tactical, physical and mental. Athletico SC's method has been shaped since 2011 through its [official partnership with Olympique Lyonnais](/blog/athletico-olympique-lyonnais-partnership)." },
    { type: "heading", text: "4. Will my child get to compete?" },
    { type: "paragraph", text: "Children grow by playing real matches. Athletico SC teams compete in Lebanese championships ([14 official titles](/achievements) so far) and travel abroad 3+ times a year to places like Ayia Napa, Spain and France." },
    {
      type: "image",
      photo: { src: matchDay, alt: "Athletico SC players in blue during a match" },
    },
    { type: "heading", text: "5. Is there a pathway for talented players?" },
    { type: "paragraph", text: "Ask what happened to past players. Athletico SC has produced 50+ national team call-ups and 20+ professional players, and its senior team, built on homegrown players, plays in Division 3." },
    { type: "heading", text: "6. Do the values match your family's?" },
    { type: "paragraph", text: "Athletico SC is independent, with no political or religious affiliation. Its values are Sportsmanship, Discipline, Professionalism, Teamwork, Integrity and Community. Through the [Athletico Foundation](/blog/athletico-impact-lebanon-foundation), 350+ players receive financial aid, so money never stops a child from playing." },
    {
      type: "faq",
      items: [
        {
          question: "At what age can my child start football at Athletico SC?",
          answer: "From age 4.",
        },
        {
          question: "Do girls train at Athletico SC?",
          answer: "Yes, Athletico SC trains both boys and girls.",
        },
        {
          question: "Where are Athletico SC's branches?",
          answer: "Across Metn and Beirut, including Athletico Sports City Dbayeh, Saint Joseph Cornet Chahwan, Mansourieh, V Club Jal el Dib, Jnah and [more](/contact#branches).",
        },
        {
          question: "Can Athletico SC help if fees are difficult?",
          answer: "Yes. The [Athletico Foundation](/blog/athletico-impact-lebanon-foundation) supports 350+ players with financial aid.",
        },
      ],
    },
  ],
};

export default post;
