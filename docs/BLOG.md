# Athletico Blog — publishing an article

The club blog at `/blog`. No database and no CMS: each article is a TypeScript
file with its photos, in `content/blog/`. Publishing is adding a folder and
deploying. A mistake in an article (a missing field, a misspelt block) fails the
build, so it never reaches the website.

---

## 1. What exists

| Route | Rendering | Purpose |
|---|---|---|
| `/blog` | Static | Featured article, category filter, all articles nine at a time |
| `/blog/<slug>` | Static, one page per article | The article, share buttons, newer / older, "More from the club" |
| `/` | Static | "Latest news": the three newest articles |
| `/sitemap.xml` | Static | Every page, product and article, with each article's date and cover |

```
content/blog/
  index.ts              THE LIST OF ARTICLES: one import per article
  sample-article/       a draft that uses every block once; copy it to start
  <slug>/
    index.ts            the article
    cover.jpg           its photos, next to it
lib/blog/
  types.ts              the shape of an article and of every block
  categories.ts         the four sections
  posts.ts              reads the articles (server only)
app/blog/               the blog page and the article page
app/components/blog/    all blog UI
```

`lib/blog/posts.ts` imports every article. Only server components may use it:
a `"use client"` file that imports it, even indirectly, would send the whole
blog to every visitor. Client components get `PostSummary` objects instead.

---

## 2. Publishing an article

1. **Make the folder.** `content/blog/<slug>/`, where the slug is the article's
   address: lowercase words joined by hyphens, e.g.
   `u14-win-the-elite-neon-cup`. Don't change it once published: shared links
   would break.
2. **Add the photos** to that folder (section 3).
3. **Write `index.ts`.** Copy `content/blog/sample-article/index.ts`, set the
   fields (section 4), keep the blocks you need (section 5) and import the
   photos from the folder:
   ```ts
   import cover from "./cover.jpg";
   import final from "./final.jpg";
   ```
4. **List it** in `content/blog/index.ts`:
   ```ts
   import u14EliteNeonCup from "./u14-win-the-elite-neon-cup";

   export const POSTS: Post[] = [sampleArticle, u14EliteNeonCup];
   ```
   Order doesn't matter: the blog sorts by date.
5. **Check it on a preview** with `draft: true` (section 6).
6. **Publish:** remove `draft: true`, merge to `main`. The deploy updates the
   blog page, "Latest news" on the home page, newer / older links, related
   articles and the sitemap.

---

## 3. Photos

- **JPEG**, long edge about **2000px**, under about **500KB**. The site makes
  smaller copies for each screen; it can't make a bad photo sharp.
- **Cover:** landscape, **3:2** (e.g. 2000×1333). Cards crop to 3:2, so keep
  faces away from the edges.
- File names: lowercase with hyphens, e.g. `final-whistle.jpg`.
- Every photo needs `alt`: what it shows, for screen readers and Google.

From an iPhone photo on a Mac (HEIC in, JPEG out):

```bash
sips -Z 2000 -s format jpeg -s formatOptions 80 IMG_1234.HEIC --out cover.jpg
```

---

## 4. The article's fields

```ts
import type { Post } from "@/lib/blog/types";
import cover from "./cover.jpg";

const post: Post = {
  slug: "u14-win-the-elite-neon-cup",   // same as the folder
  title: "U14 win the Elite Neon Cup",
  summary: "One or two sentences. Shown on cards, in Google results and when the link is shared.",
  date: "2026-12-16",                   // publication date, YYYY-MM-DD
  category: "tournaments",
  cover: { src: cover, alt: "The U14 team with the trophy" },
  body: [
    // blocks, section 5
  ],
};

export default post;
```

Optional fields:

| Field | Effect |
|---|---|
| `author: "Name"` | Shown under the title. Without it: Athletico Sports Club. |
| `featured: true` | Puts the article at the top of `/blog`. The newest featured article wins; with none, the newest article is featured. Remove the flag from an old article to stop featuring it. |
| `draft: true` | Shown on previews and local machines, never on the live site. |
| `updated: "2026-12-20"` | Set when a published article is corrected. Tells Google it changed (sitemap and search data). |
| `keywords: ["football academy Lebanon", …]` | The searches the article is written for. Given to search engines with the article. |

**Categories:** `"academy"`, `"tournaments"`, `"club-news"`,
`"olympique-lyonnais"`. They are fixed in `lib/blog/categories.ts`.

Reading time is worked out from the text.

---

## 5. Blocks

An article's `body` is a list of blocks, shown in order. Text in `paragraph`,
`list` and `quote` accepts **bold** and links:

- `**bold words**`
- `[the store](/store)`: a page of this site, opens in the same tab
- `[our Instagram](https://www.instagram.com/athletico.sc)`: another site, opens in a new tab

Links must start with `/`, `https://`, `http://`, `mailto:` or `tel:`.
Anything else prints as typed.

**Paragraph**
```ts
{ type: "paragraph", text: "The U14 team won the **Elite Neon Cup** on Saturday." },
```

**Heading**: splits a long article into parts. Plain text.
```ts
{ type: "heading", text: "The final" },
```

**List**: add `ordered: true` for a numbered list.
```ts
{ type: "list", items: ["Training kit", "Water bottle", "Shin pads"] },
{ type: "list", ordered: true, items: ["Warm-up", "Drills", "Match"] },
```

**Photo**: caption optional.
```ts
{ type: "image", photo: { src: final, alt: "The team after the final whistle" }, caption: "After the final whistle." },
```

**Gallery**: two to six photos from the same day, cropped square. Caption optional.
```ts
{
  type: "gallery",
  photos: [
    { src: warmup, alt: "Players warming up" },
    { src: huddle, alt: "The team huddle before kick-off" },
    { src: trophy, alt: "The captain lifting the trophy" },
  ],
  caption: "Elite Neon Cup, final day.",
},
```

**Quote**: `by` optional.
```ts
{ type: "quote", text: "They played for each other all weekend.", by: "Name, U14 coach" },
```

**Score**: a match result. `label` optional.
```ts
{
  type: "score",
  home: { team: "Athletico", score: 2 },
  away: { team: "Liverpool FC", score: 0 },
  label: "Elite Neon Cup · Semi-final",
},
```

**Key figures**: two to four read best.
```ts
{
  type: "stats",
  items: [
    { value: "120", label: "players at the camp" },
    { value: "5", label: "days" },
  ],
},
```

**Video**: `title` describes the video for screen readers.
- YouTube: the id is after `watch?v=` (`youtube.com/watch?v=yb9A3cTLRvY` →
  `yb9A3cTLRvY`). The video loads only when the reader presses play.
- Instagram: the id is after `/p/` or `/reel/`
  (`instagram.com/p/DcePPf1DaCv/` → `DcePPf1DaCv`).
```ts
{ type: "video", provider: "youtube", id: "yb9A3cTLRvY", title: "Athletico SC featured on OLTV" },
{ type: "video", provider: "instagram", id: "DcePPf1DaCv", title: "This week's training schedules" },
```

**FAQ**: the questions and answers at the end of an article, under a
"Frequently asked questions" heading. They are also given to Google and AI
search (ChatGPT, Gemini, Perplexity) as FAQ data, next to the article's own
data. Answers accept **bold** and links.
```ts
{
  type: "faq",
  items: [
    { question: "When was Athletico SC founded?", answer: "In 2006, by parents, for their children." },
    { question: "How many players does Athletico SC have?", answer: "More than 2,300 boys and girls, from age 4." },
  ],
},
```

---

## Writing for Google and AI search

The club's posts follow these rules (from the club's SEO brief):

- **Answer first.** The article and each section open with a short, direct
  answer. AI tools quote single paragraphs, so each one makes sense alone.
- **Headings are the questions people ask**, e.g. "How did Athletico SC start?".
- **Full names every time**: Athletico Sports Club (Athletico SC), Olympique
  Lyonnais (OL), Asian Football Confederation (AFC).
- **Concrete numbers and dates** (2006, 2011, 2,300+, 350+), the same as the
  rest of the website.
- **A short FAQ at the end** (the FAQ block).
- **Links** to official sources (OL, AFC) and to the club's other articles,
  e.g. `[our partnership with Olympique Lyonnais](/blog/athletico-olympique-lyonnais-partnership)`.
- The `summary` is the meta description: about 150 characters, with the
  main search words.

---

## 6. Checking before publishing

1. `npm run dev` shows the article at `http://localhost:3000/blog/<slug>`,
   drafts included. `npx tsc --noEmit -p .` then catches a missing field or a
   misspelt block in seconds. (On a fresh clone run `npm run dev` first: it
   creates `next-env.d.ts`, without which every photo import is an error.)
2. Push a branch with the article as `draft: true`. Vercel builds a preview
   (link in the pull request or the Vercel dashboard); drafts show there, so
   the client can read the article at `<preview>/blog/<slug>` before it goes live.
3. Check it on a phone as well as a computer, and that it appears on `/blog`,
   under its category and on the home page.

**Share preview** (the photo, title and summary on WhatsApp, Facebook and X).
WhatsApp and Facebook can't read a preview that is behind Vercel's login (the
default), so:

- Before publishing, open the preview's page source and check `og:title`,
  `og:description` and `og:image` (open the `og:image` link: it must show the
  cover).
- After publishing, paste the live link into the
  [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/)
  ("Scrape Again" refreshes Facebook's copy after a change), and send it to
  yourself on WhatsApp. WhatsApp keeps its first copy of a link's preview for a
  while, so check the cover and summary before sharing the link widely.
- `NEXT_PUBLIC_SITE_URL` must be the live domain, or the share image points to
  the wrong address.
