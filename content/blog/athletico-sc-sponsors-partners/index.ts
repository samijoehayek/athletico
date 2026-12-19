// From the club's five SEO articles (Philippe Matta, 18 December 2026): the
// text as sent, with photos and links to the club's pages and official sources.

import type { Post } from "@/lib/blog/types";
import cover from "@/public/homepage/football.jpeg";
import sportsCity from "@/public/branches/dbaye.jpg";

const post: Post = {
  slug: "athletico-sc-sponsors-partners",
  title: "The Partners Behind Athletico SC",
  summary: "Toters, Go Greece, Commercial Insurance & Comin, BOB Finance and more: meet the partners who back youth football with Athletico SC in Lebanon.",
  date: "2026-12-18",
  category: "club-news",
  keywords: ["Athletico sponsors", "sports sponsorship Lebanon", "Toters football", "sponsor youth football Lebanon"],
  cover: { src: cover, alt: "An Athletico SC player in the club's blue kit, running with the ball" },
  body: [
    { type: "paragraph", text: "**Athletico SC is supported by partners who believe in Lebanese youth: Toters (main sponsor, front of shirt), Go Greece (back of shirt), Commercial Insurance & Comin (official sponsor), alongside BOB Finance, Promomedia and others.** Their support helps 2,300+ young players train, compete and travel." },
    { type: "heading", text: "Who sponsors Athletico SC?" },
    {
      type: "list",
      items: [
        "**Toters**: main sponsor, on the front of the Athletico SC shirt",
        "**Go Greece**: on the back of the shirt",
        "**Commercial Insurance & Comin**: official sponsor, supporting player safety and peace of mind",
        "**BOB Finance, Promomedia** and other partners who support the club's facilities, media and community",
      ],
    },
    { type: "heading", text: "Why do brands partner with Athletico SC?" },
    { type: "paragraph", text: "Partnering with Athletico SC means reaching thousands of Lebanese families in a positive, trusted setting: 2,300+ players, their parents and a wide alumni community, at [10 branches](/contact#branches), at Athletico Sports City Dbayeh, on match days and on trips abroad. Above all, it means being part of a [story about children, values and community](/blog/athletico-impact-lebanon-foundation)." },
    {
      type: "image",
      photo: { src: sportsCity, alt: "The pitch at Athletico Sports City in Dbayeh, seen from above" },
      caption: "Athletico Sports City in Dbayeh.",
    },
    { type: "heading", text: "How can a brand become an Athletico SC partner?" },
    { type: "paragraph", text: "Athletico SC offers five partnership tiers: Bronze, Silver, Gold, Platinum and Main Sponsor. Each tier combines visibility (kits, facilities, digital) with real involvement in the club's community. To discuss a partnership, contact Athletico SC on WhatsApp at [+961 70 202 030](https://wa.me/96170202030)." },
    {
      type: "faq",
      items: [
        {
          question: "Who is Athletico SC's main sponsor?",
          answer: "Toters, on the front of the shirt.",
        },
        {
          question: "Who is on the back of the Athletico SC shirt?",
          answer: "Go Greece.",
        },
        {
          question: "Who is Athletico SC's official insurance partner?",
          answer: "Commercial Insurance & Comin.",
        },
        {
          question: "Can my company sponsor Athletico SC?",
          answer: "Yes. There are five tiers, from Bronze to Main Sponsor.",
        },
      ],
    },
  ],
};

export default post;
