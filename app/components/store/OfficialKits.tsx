// app/components/store/OfficialKits.tsx
//
// The club's kits, shown large straight after the Christmas band (club request,
// Dec 2026): White Kit (the new design, first), Blue Kit, Goalkeeper Kit. Same
// card language as the Christmas band (big photo, white arrow badge, swipeable
// row on phones), on the store's light background so the two read as separate
// sections. The kits also stay in the grid under the Kits filter.

import Image from "next/image";
import Link from "next/link";
import { OFFICIAL_KITS } from "@/lib/store/catalog";
import { formatUSD } from "@/lib/store/pricing";
import type { Product } from "@/lib/store/types";

export default function OfficialKits() {
  if (OFFICIAL_KITS.length === 0) return null;

  return (
    <section
      id="kits"
      aria-labelledby="kits-title"
      className="w-full bg-[#F1EAEA] px-6 md:px-12 lg:px-16 pt-14 md:pt-20 pb-4 md:pb-6"
    >
      <div className="max-w-screen-2xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-10 md:mb-14">
          <div className="lg:col-span-7">
            <p className="text-[#2B87C8] text-xs md:text-sm font-medium uppercase tracking-[0.28em] mb-4">
              Official kits
            </p>
            <h2
              id="kits-title"
              className="text-[#0B3E80] font-extrabold uppercase leading-[0.88] tracking-tight"
              style={{ fontSize: "clamp(44px, 7.5vw, 112px)" }}
            >
              Wear the badge
            </h2>
          </div>
          <p className="lg:col-span-5 text-[#0B3E80]/70 text-sm md:text-base leading-relaxed max-w-md lg:justify-self-end">
            Shirt, short and socks in the club&apos;s colours. Add a name and number on the back
            {(OFFICIAL_KITS[0].personalisation?.priceUSD ?? 0) > 0
              ? ` for ${formatUSD(OFFICIAL_KITS[0].personalisation!.priceUSD).replace(".00", "")}.`
              : ", included in the price."}
          </p>
        </div>

        <div className="-mx-6 px-6 flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 sm:gap-x-5 md:gap-x-8 sm:overflow-visible sm:pb-0">
          {OFFICIAL_KITS.map((kit, i) => (
            <KitCard key={kit.slug} kit={kit} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function KitCard({ kit, index }: { kit: Product; index: number }) {
  const options = kit.colourways ?? [];
  const caption = options.length > 1 ? options.map((c) => c.name).join(" or ") : "Shirt, short and socks";
  const soldOut = kit.variants.every((v) => v.stock === "out");

  return (
    <Link
      href={`/store/${kit.slug}`}
      className="group block shrink-0 w-[78%] snap-start sm:w-auto"
      style={{ animation: "fadeInUp 0.5s ease-out both", animationDelay: `${index * 80}ms` }}
    >
      <div className="relative w-full aspect-[4/5] overflow-hidden bg-white">
        <Image
          src={kit.images[0]}
          alt={kit.name}
          fill
          sizes="(max-width: 640px) 90vw, 33vw"
          className="object-cover transition-all duration-700 group-hover:scale-105 group-hover:opacity-0"
        />
        <Image
          src={kit.images[1] ?? kit.images[0]}
          alt=""
          aria-hidden
          fill
          sizes="(max-width: 640px) 90vw, 33vw"
          className="object-cover opacity-0 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
        />
        <div className="absolute top-0 right-0 w-10 h-10 md:w-12 md:h-12 bg-[#0B3E80] flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" aria-hidden>
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
          </svg>
        </div>
        {index === 0 && (
          <span className="absolute top-3 left-3 bg-[#FFE400] text-[#0B3E80] text-[10px] font-bold uppercase tracking-[0.16em] px-2 py-1">
            New design
          </span>
        )}
        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#F1EAEA]/60">
            <span className="bg-[#0B3E80] text-white text-xs font-bold uppercase tracking-[0.2em] px-4 py-2">
              Sold out
            </span>
          </div>
        )}
      </div>

      <div className="pt-5 flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between lg:gap-4">
        <div className="min-w-0">
          <h3 className="text-[#0B3E80] text-lg md:text-xl font-bold uppercase leading-tight group-hover:text-[#2B87C8] transition-colors">
            {kit.name}
          </h3>
          <p className="text-[#0B3E80]/55 text-xs md:text-sm mt-1.5">{caption}</p>
        </div>
        <p className="text-[#0B3E80] text-xl lg:text-2xl font-bold shrink-0">{formatUSD(kit.priceUSD)}</p>
      </div>
    </Link>
  );
}
