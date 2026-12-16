# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Athletico is a sports club website built with Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS 4. It is a static/client-rendered site with no database or authentication. The only API routes are the store's, in `app/api/orders` (the order book is a Google Sheet; see `docs/STORE.md`). Apart from the blog's articles (`content/blog/`), content data is hardcoded in components.

## Commands

- `npm run dev` — Start development server (port 3000)
- `npm run build` — Production build
- `npm start` — Start production server
- `npm run lint` — Run ESLint

No test framework is configured.

## Architecture

**Routing:** Next.js App Router with pages at `app/*/page.tsx`. Routes include `/`, `/inside-athletico`, `/team`, `/contact`, `/achievements`, `/alumni`, `/olympique-lyonnais`, `/blog`.

**Blog:** Articles are TypeScript files in `content/blog/<slug>/` with their photos, listed in `content/blog/index.ts`; `lib/blog/` holds the types and the reads (`posts.ts`). Every article is a static page. `lib/blog/posts.ts` imports every article, so it must never be imported by a `"use client"` file: server components pass `PostSummary` objects down. Publishing steps are in `docs/BLOG.md`.

**Components:** All in `app/components/`, organized by page (e.g., `contact/`, `team/`, `careers/`). Every interactive component uses `"use client"`. State is managed with React hooks only — no external state library.

**Styling:** Tailwind CSS 4 with utility classes. Custom theme variables defined in `app/globals.css`. Brand colours are navy `#0B3E80`, blue `#2B87C8`, yellow `#FFE400` and off-white `#F1EAEA` (`--color-brand-*`). Responsive design uses Tailwind breakpoints plus `isMobile` state checks for layout switching in complex components.

**Animation (dual-library approach):**
- **Framer Motion** — Component transitions, carousels (`AnimatePresence`), infinite scrolling banners. Used in Stories, OurClubSection, Footer.
- **GSAP + ScrollTrigger** — Scroll-pinned horizontal carousels and scroll-triggered effects. Used in Activities, Achievement page.

**Navbar:** `Navbar.tsx` takes `mode`: `light` (white text, over photos) or `dark` (navy text, on off-white pages). Active route detected via `usePathname()`.

**Images:** Mix of local assets in `public/` and remote Unsplash URLs. `next.config.ts` allows `images.unsplash.com` and `i.ytimg.com` (YouTube thumbnails in articles) as remote patterns. Use `next/image` with proper `sizes` and `priority` props.

**Font:** Outfit (Google Font) loaded in `app/layout.tsx` with CSS variable `--font-outfit`.

**Path alias:** `@/*` maps to the project root (configured in `tsconfig.json`).

**WhatsApp integration:** Floating button in root layout links to `wa.me/96170202030` with pre-filled message.
