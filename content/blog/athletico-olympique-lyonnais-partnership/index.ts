// From the club's five SEO articles (Philippe Matta, 18 December 2026): the
// text as sent, with photos and links to the club's pages and official sources.

import type { Post } from "@/lib/blog/types";
import cover from "@/public/ol/ol.jpeg";
import celebration from "@/public/homepage/main.jpg";

const post: Post = {
  slug: "athletico-olympique-lyonnais-partnership",
  title: "Athletico SC and Olympique Lyonnais: A Partnership Since 2011",
  summary: "Since 2011, Athletico SC has been Olympique Lyonnais' first international partner, bringing European standards to youth football in Lebanon.",
  date: "2026-12-18",
  category: "olympique-lyonnais",
  keywords: ["Olympique Lyonnais Lebanon", "OL academy Lebanon", "Lyon football academy Beirut", "AFC one-star academy Lebanon"],
  cover: { src: cover, alt: "Young Athletico SC players with a coach in Olympique Lyonnais kit" },
  body: [
    { type: "paragraph", text: "**Athletico SC has had an official sporting partnership with Olympique Lyonnais (OL), one of France's leading football clubs, since 2011.** It was OL's first international partnership, and it has been renewed until June 2029. Athletico SC is also recognized as a One-Star Academy under the Asian Football Confederation (AFC) Elite Youth Scheme." },
    { type: "heading", text: "What is the Athletico SC and Olympique Lyonnais partnership?" },
    { type: "paragraph", text: "It is a sporting partnership, not a commercial one. [Olympique Lyonnais](https://www.ol.fr/en) is known in Europe for developing young players, and Athletico SC [works with OL](/olympique-lyonnais) to keep its methodology, coaching and standards at a European level." },
    { type: "heading", text: "What does the partnership mean for players and parents?" },
    { type: "paragraph", text: "For players, it means training with a method shaped by a top European academy. For parents, it means their child trains in a club connected to European standards, right here in Lebanon." },
    { type: "heading", text: "What is an AFC One-Star Academy?" },
    { type: "paragraph", text: "The [AFC Elite Youth Scheme](https://www.the-afc.com/en/about_afc/technical/youth_development.html) grades football academies across Asia as One-Star, Two-Star or Three-Star, based on criteria covering administration, facilities, programs and player development. Athletico SC's One-Star status recognizes that the essential building blocks of an elite youth academy are in place." },
    {
      type: "image",
      photo: { src: celebration, alt: "Athletico SC players celebrating a goal together" },
    },
    { type: "heading", text: "Why do these partnerships matter for Lebanese football?" },
    { type: "paragraph", text: "Lebanon has talented young players. International standards help that talent grow in a structured way, and the results show: 50+ national team call-ups and 20+ professional players from Athletico SC." },
    {
      type: "faq",
      items: [
        {
          question: "Since when is Athletico SC partnered with Olympique Lyonnais?",
          answer: "Since 2011.",
        },
        {
          question: "Is Athletico SC Olympique Lyonnais' first international partner?",
          answer: "Yes, it was OL's first international partnership.",
        },
        {
          question: "Until when does the partnership run?",
          answer: "It has been renewed until June 2029.",
        },
        {
          question: "Is Athletico SC recognized by the AFC?",
          answer: "Yes, as a One-Star Academy under the AFC Elite Youth Scheme.",
        },
      ],
    },
  ],
};

export default post;
