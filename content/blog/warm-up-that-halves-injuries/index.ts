// A researched article: FIFA's "11+ Kids" warm-up and what the trial found.
// Figures are from the trial's published abstract and the University of
// Basel's announcement (sources listed at the end of the article).

import type { Post } from "@/lib/blog/types";
import huddle from "@/public/homepage/footer-main.jpg";
import match from "@/public/homepage/football.jpeg";

const post: Post = {
  slug: "warm-up-that-halves-injuries",
  title: "The 15-minute warm-up that halves injuries in young footballers",
  summary:
    "A large study of children's football found that a simple warm-up, FIFA's \"11+ Kids\", cut injuries by almost half. Here's what it is, what the research found, and why doing it every session matters.",
  date: "2026-12-17",
  category: "academy",
  cover: { src: huddle, alt: "Athletico players gathered together on the pitch before training" },
  featured: true,
  body: [
    {
      type: "paragraph",
      text: "Every training session starts with a warm-up. Most of the time it's a few laps and some stretches. Research on children's football shows that the kind of warm-up makes a real difference: one designed to prevent injuries can cut them **by almost half**.",
    },
    { type: "heading", text: "What the research found" },
    {
      type: "paragraph",
      text: "In 2018, a research team led by the University of Basel published a trial comparing children's football teams that kept their usual warm-up with teams that replaced it with **\"11+ Kids\"**, a programme developed with FIFA for players aged 7 to 13.",
    },
    {
      type: "paragraph",
      text: "Teams using the new warm-up had an injury rate **48% lower** than teams warming up as usual. A follow-up analysis of the same trial found that **severe injuries**, the ones that keep a child off the pitch for weeks, were reduced by **more than half**.",
    },
    {
      type: "stats",
      items: [
        { value: "48%", label: "lower injury rate" },
        { value: "50%+", label: "fewer severe injuries" },
        { value: "15 min", label: "at the start of each session" },
        { value: "7", label: "exercises" },
      ],
    },
    { type: "heading", text: "What's in the warm-up" },
    {
      type: "paragraph",
      text: "The programme has seven exercises, done at the start of every session **in place of** the usual warm-up. It takes around 15 minutes, so it fits into training rather than adding to it.",
    },
    {
      type: "list",
      ordered: true,
      items: [
        "A running game that keeps players alert",
        "Skating jumps",
        "Single-leg stance",
        "Press-ups",
        "Single-leg jumps",
        "\"Spiderman\"",
        "Sideways roll",
      ],
    },
    {
      type: "paragraph",
      text: "Each exercise has several levels of difficulty. Children start at the first level and move up once they've mastered it, so the warm-up keeps challenging them as they grow.",
    },
    {
      type: "image",
      photo: { src: match, alt: "An Athletico player running with the ball during a match" },
      caption: "Balance, strength and landing well all come into play in every match.",
    },
    { type: "heading", text: "Why it works" },
    {
      type: "paragraph",
      text: "The exercises train balance, strength, jumping and landing, and how to fall safely. These are the same movements behind many of the knocks, twists and falls children pick up in football. A player who lands well and keeps their balance under pressure is less likely to get hurt.",
    },
    { type: "heading", text: "Doing it every time is what counts" },
    {
      type: "paragraph",
      text: "In the trial, the more regularly teams used the warm-up, the fewer injuries their players had. A warm-up done now and then protects far less than one done at **every** session.",
    },
    { type: "heading", text: "How parents can help" },
    {
      type: "list",
      items: [
        "Arrive a few minutes early, so your child doesn't miss the warm-up",
        "Treat the warm-up as part of training, not something to skip when running late",
        "Encourage the same habit at home before kickabouts with friends",
        "Tell the coach about any pain early, rather than playing through it",
      ],
    },
    { type: "heading", text: "Sources" },
    {
      type: "list",
      items: [
        "Rössler R. et al. (2018). [A Multinational Cluster Randomised Controlled Trial to Assess the Efficacy of \"11+ Kids\"](https://link.springer.com/article/10.1007/s40279-017-0834-8). Sports Medicine.",
        "University of Basel (2018). [Correct warm-up reduces soccer injuries in children by half](https://www.unibas.ch/en/News-Events/News/Uni-Research/Soccer-Injuries-in-Children.html).",
        "The trial's registration, with its follow-up analysis of severe injuries: [ClinicalTrials.gov NCT02222025](https://clinicaltrials.gov/study/NCT02222025).",
      ],
    },
  ],
};

export default post;
