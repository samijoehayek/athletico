"use client";

// app/components/blog/ShareButtons.tsx
//
// Share an article on WhatsApp or Facebook, or copy its link. The address is
// read from the browser, so it is right on any domain (previews included); the
// static HTML carries the live site's address until the page hydrates.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SITE_URL } from "@/lib/site";

const BUTTON =
  "inline-flex items-center justify-center gap-2.5 min-h-11 px-5 border border-[#0B3E80]/30 text-[#0B3E80] text-xs font-bold uppercase tracking-wider hover:bg-[#0B3E80] hover:border-[#0B3E80] hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B87C8]";

const COPIED_FOR_MS = 2000;

export default function ShareButtons({ title, path }: { title: string; path: string }) {
  const url = useSyncExternalStore(
    subscribe,
    () => window.location.origin + window.location.pathname,
    () => SITE_URL + path,
  );
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_FOR_MS);
  }

  return (
    <div>
      <p className="text-[#0B3E80]/55 text-[11px] font-bold uppercase tracking-[0.18em] mb-4">
        Share this article
      </p>
      <div className="flex flex-wrap gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={BUTTON}
        >
          <WhatsAppIcon />
          WhatsApp
        </a>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={BUTTON}
        >
          <FacebookIcon />
          Facebook
        </a>
        <button type="button" onClick={copy} className={BUTTON}>
          <LinkIcon />
          {copied ? "Link copied" : "Copy link"}
        </button>
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Link copied" : ""}
      </span>
    </div>
  );
}

/** The address doesn't change while the article is open, so there is nothing to listen to. */
function subscribe() {
  return () => {};
}

function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12.04 2.01C6.53 2.01 2.01 6.53 2.01 12.04c0 1.77.46 3.5 1.33 5.03L2 22l5.11-1.33a10 10 0 0 0 4.93 1.26h.01c5.51 0 10.03-4.52 10.03-10.03 0-5.51-4.52-9.89-10.03-9.89zm5.88 14.26c-.25.7-1.45 1.34-2 1.43-.5.08-1.14.12-1.84-.12-.43-.14-.99-.32-1.7-.64-3.01-1.3-4.97-4.3-5.12-4.5-.15-.2-1.22-1.63-1.22-3.11 0-1.48.78-2.21 1.06-2.51.28-.3.61-.38.81-.38.2 0 .41 0 .59.01.19.01.44-.07.69.53.25.6.85 2.07.93 2.22.08.15.13.33.02.53-.11.2-.16.33-.31.51-.15.18-.32.4-.46.54-.15.15-.3.32-.13.62.17.3.75 1.23 1.6 1.99 1.1.98 2.03 1.28 2.33 1.43.3.15.48.13.66-.08.18-.2.76-.89.97-1.2.2-.3.41-.25.69-.15.28.1 1.77.84 2.08.99.3.15.51.23.59.36.08.13.08.75-.17 1.45z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}
