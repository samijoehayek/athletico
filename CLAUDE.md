# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Athletico is a sports club website built with Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS 4. Every page is prerendered except order pages (`/store/order/[ref]`), with no database or authentication. The only API routes are the store's, in `app/api/orders` (the order book is a Google Sheet; see `docs/STORE.md`). The store's catalogue is `lib/store/catalog.ts`, the branches are `lib/branches.ts`, the Terms are `lib/legal/` and the blog's articles are `content/blog/`; other content is hardcoded in components.

## Commands

- `npm run dev` — Start development server (port 3000)
- `npm run build` — Production build
- `npm start` — Start production server
- `npm run lint` — Run ESLint

No test framework is configured.

## Architecture

**Routing:** Next.js App Router with pages at `app/*/page.tsx`. Routes include `/`, `/inside-athletico`, `/team`, `/contact`, `/achievements`, `/alumni`, `/olympique-lyonnais`, `/blog`, `/store` and `/terms`. `app/sitemap.ts` lists the public pages by hand, so add new ones there.

**Blog:** Articles are TypeScript files in `content/blog/<slug>/` with their photos, listed in `content/blog/index.ts`; `lib/blog/` holds the types and the reads (`posts.ts`). Every article is a static page. `lib/blog/posts.ts` imports every article, so it must never be imported by a `"use client"` file: server components pass `PostSummary` objects down. Publishing steps are in `docs/BLOG.md`.

**Components:** All in `app/components/`, with the larger sections in their own folders (`blog/`, `contact/`, `store/`, `team/`). Every interactive component uses `"use client"`. State is managed with React hooks only — no external state library.

**Styling:** Tailwind CSS 4 with utility classes. Custom theme variables defined in `app/globals.css`. Brand colours are navy `#0B3E80`, blue `#2B87C8`, yellow `#FFE400` and off-white `#F1EAEA`; components write them as hex values (`bg-[#0B3E80]`), and the theme also has them as `--color-brand-*`. Responsive design uses Tailwind breakpoints plus `isMobile` state checks for layout switching in complex components.

**Animation (dual-library approach):**
- **Framer Motion** — Component transitions, carousels (`AnimatePresence`), infinite scrolling banners, count-ups and drawers. Used in most sections, e.g. Activities, Partners, Footer, CartDrawer.
- **GSAP + ScrollTrigger** — The scroll-pinned stacking cards on `/olympique-lyonnais`, its only use.

**Navbar:** `Navbar.tsx` takes `mode`: `light` (white text, over photos) or `dark` (navy text, on off-white pages). Active route detected via `usePathname()`.

**Images:** Local assets in `public/`, or next to the article for the blog. The only remote host `next.config.ts` allows is `i.ytimg.com` (YouTube thumbnails in articles). Product photo paths are built from names in `lib/store/catalog.ts`, so searching for a filename doesn't show whether it's used. Use `next/image` with proper `sizes` and `priority` props.

**Fonts:** Loaded in `app/layout.tsx`: QB One Bold, the brand font (`app/fonts/`, `--qb-one-font`), used by default, and Outfit (Google Font, `--font-outfit`) for `p` and `li`. `app/globals.css` sets which is used where.

**Path alias:** `@/*` maps to the project root (configured in `tsconfig.json`).

**WhatsApp integration:** Floating button in root layout links to `wa.me/96170202030` with pre-filled message.
