"use client";

// app/components/blog/VideoEmbed.tsx
//
// YouTube starts as its thumbnail and a play button: the player and its
// scripts load only when the reader presses play. Instagram has no thumbnail
// to show without its script, so its embed loads lazily as the reader scrolls
// to it.

import Image from "next/image";
import { useState } from "react";

const CAPTION = "font-[family-name:var(--font-outfit)] mt-3 text-sm leading-snug text-[#0B3E80]/55";

export default function VideoEmbed({
  provider,
  id,
  title,
}: {
  provider: "youtube" | "instagram";
  id: string;
  title: string;
}) {
  return (
    <figure>
      {provider === "youtube" ? (
        <YouTube id={id} title={title} />
      ) : (
        // The embed doesn't resize itself without Instagram's script, so its
        // height follows its width: a 4:5 post plus the header and footer bars.
        <div className="@container mx-auto w-full max-w-[540px] bg-white">
          <iframe
            src={`https://www.instagram.com/p/${id}/embed`}
            title={title}
            loading="lazy"
            className="block w-full h-[calc(125cqw+200px)] border-0"
          />
        </div>
      )}
      <figcaption className={`${CAPTION} ${provider === "instagram" ? "text-center" : ""}`}>
        {title}
      </figcaption>
    </figure>
  );
}

function YouTube({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-[#0B3E80]">
      {playing ? (
        <iframe
          // Focus moves into the player so keyboard users keep their place.
          ref={(frame) => frame?.focus()}
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play video: ${title}`}
          className="group absolute inset-0 h-full w-full cursor-pointer focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#2B87C8]"
        >
          <Image
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            fill
            sizes="(max-width: 1088px) 100vw, 1024px"
            className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
          />
          <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-[#0B3E80] text-white transition-colors group-hover:bg-[#2B87C8] md:h-20 md:w-20">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M8 5.14v13.72L19 12 8 5.14z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
