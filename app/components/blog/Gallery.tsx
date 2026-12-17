// app/components/blog/Gallery.tsx
//
// Photos from the same day in a grid of square crops. Phones show two columns;
// with an odd count the first photo takes the full width, so no row is left
// half empty. Larger screens pick columns by count: 2 and 4 photos in twos,
// 5 as a row of two over a row of three, anything else in threes.

import Image from "next/image";
import type { Photo } from "@/lib/blog/types";

export default function Gallery({ photos, caption }: { photos: Photo[]; caption?: string }) {
  const count = photos.length;
  const columns =
    count === 2 || count === 4 ? "md:grid-cols-2" : count === 5 ? "md:grid-cols-6" : "md:grid-cols-3";

  return (
    <figure>
      <div className={`grid grid-cols-2 ${columns} gap-2 md:gap-3`}>
        {photos.map((photo, i) => {
          const lead = count % 2 === 1 && i === 0;
          const span = count === 5 ? (i < 2 ? "md:col-span-3" : "md:col-span-2") : "md:col-span-1";
          return (
            <div
              key={i}
              className={`relative aspect-square overflow-hidden bg-[#e3e9f2] ${lead ? "col-span-2" : ""} ${span}`}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes={`(max-width: 767px) ${lead ? "100vw" : "50vw"}, 512px`}
                placeholder="blur"
                className="object-cover"
              />
            </div>
          );
        })}
      </div>
      {caption && (
        <figcaption className="font-[family-name:var(--font-outfit)] mt-3 text-sm leading-snug text-[#0B3E80]/55">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
