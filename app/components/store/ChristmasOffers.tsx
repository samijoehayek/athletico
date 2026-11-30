// app/components/store/ChristmasOffers.tsx
//
// The season's offers, first thing under the store hero. It carries on the
// hero's navy diagonal, so the page reads as one piece, and keeps the site's
// devices (display type, white arrow badge, cross-fade on hover, the slogan
// band) with three seasonal touches: slow snowfall, a gold accent and a gift
// tag for the price. The "worth" price only shows when the offer is cheaper
// than buying its items one by one.

import Image from "next/image";
import Link from "next/link";
import { OFFERS, bundleWorthUSD, getProduct } from "@/lib/store/catalog";
import { formatUSD } from "@/lib/store/pricing";
import type { Product } from "@/lib/store/types";

const GOLD = "#E5C36B";

export default function ChristmasOffers() {
  if (OFFERS.length === 0) return null;

  return (
    <section
      id="christmas"
      aria-labelledby="christmas-title"
      className="relative isolate overflow-hidden bg-[#0B3E80] text-white"
    >
      {/* A soft light on the right, so the band has depth without a photo. It
          stays clear of the top edge, where the band meets the hero's flat navy. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 82% 42%, rgba(43,135,200,0.38), transparent 72%), linear-gradient(180deg, #0B3E80 0%, #08326A 100%)",
        }}
      />
      <Snow />

      <div className="relative px-6 md:px-12 lg:px-16 pt-4 md:pt-8 pb-16 md:pb-24">
        <div className="max-w-screen-2xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-10 md:mb-14">
            <div className="lg:col-span-7">
              <p
                className="flex items-center gap-3 text-xs md:text-sm font-medium uppercase tracking-[0.28em] mb-4"
                style={{ color: GOLD }}
              >
                <Star />
                Christmas offers
                <Star />
              </p>
              <h2
                id="christmas-title"
                className="font-extrabold uppercase leading-[0.88] tracking-tight"
                style={{ fontSize: "clamp(48px, 8.5vw, 128px)" }}
              >
                Gift the <span style={{ color: GOLD }}>passion</span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-white/70 text-sm md:text-base leading-relaxed max-w-md lg:justify-self-end">
              Three Athletico bundles for the season, each with our club hoodie in white or blue.
              Choose the size, order online and collect from your branch.
            </p>
          </div>

          {/* Phones: a swipeable row with the next offer peeking in, so the
              band stays short and the range below is a scroll away. */}
          <div className="-mx-6 px-6 flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 sm:gap-x-5 md:gap-x-8 sm:overflow-visible sm:pb-0">
            {OFFERS.map((offer, i) => (
              <OfferCard key={offer.slug} offer={offer} index={i} />
            ))}
          </div>
        </div>
      </div>

      {/* The slogan band, as under the featured product further down. */}
      <div className="relative overflow-hidden border-t border-white/15 py-3">
        <div className="whitespace-nowrap text-[#F1EAEA]/25 font-bold uppercase text-2xl md:text-4xl">
          {"Merry Christmas · Live your passion · ".repeat(8)}
        </div>
      </div>
    </section>
  );
}

function OfferCard({ offer, index }: { offer: Product; index: number }) {
  const worth = bundleWorthUSD(offer);
  const saving = worth !== null && worth > offer.priceUSD ? worth - offer.priceUSD : 0;
  const extra = offer.bundle ? getProduct(offer.bundle.includes[1]) : undefined;
  const white = offer.colourways?.find((c) => c.id === "white")?.images[0] ?? offer.images[0];
  const blue = offer.colourways?.find((c) => c.id === "blue")?.images[0] ?? white;
  const soldOut = offer.variants.every((v) => v.stock === "out");

  return (
    <Link
      href={`/store/${offer.slug}`}
      className="group block shrink-0 w-[78%] snap-start sm:w-auto"
      style={{ animation: "fadeInUp 0.5s ease-out both", animationDelay: `${index * 80}ms` }}
    >
      <div className="relative w-full aspect-[4/5] overflow-hidden bg-white">
        <Image
          src={white}
          alt={`${offer.name}, Christmas offer`}
          fill
          sizes="(max-width: 640px) 90vw, 33vw"
          priority={index === 0}
          className="object-cover transition-all duration-700 group-hover:scale-105 group-hover:opacity-0"
        />
        <Image
          src={blue}
          alt=""
          aria-hidden
          fill
          sizes="(max-width: 640px) 90vw, 33vw"
          className="object-cover opacity-0 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
        />

        <GiftTag price={offer.priceUSD} />

        {/* White square arrow badge, as on every product card. */}
        <div className="absolute top-0 right-0 w-10 h-10 md:w-12 md:h-12 bg-white flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0B3E80" strokeWidth="2" aria-hidden>
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
          </svg>
        </div>

        {saving > 0 && (
          <span
            className="absolute bottom-0 left-0 text-[#0B3E80] text-[11px] font-bold uppercase tracking-[0.16em] px-3 py-2"
            style={{ background: GOLD }}
          >
            Save {formatUSD(saving)}
          </span>
        )}

        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0B3E80]/40">
            <span className="bg-[#0B3E80] text-white text-xs font-bold uppercase tracking-[0.2em] px-4 py-2">
              Sold out
            </span>
          </div>
        )}
      </div>

      {/* Price under the name until there's room beside it, as on the product cards. */}
      <div className="pt-5 flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between lg:gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] mb-1.5" style={{ color: GOLD }}>
            Offer {String(index + 1).padStart(2, "0")}
          </p>
          <h3 className="text-white text-lg md:text-xl font-bold uppercase leading-tight group-hover:text-[#9FD0F2] transition-colors">
            {offer.name}
          </h3>
          <p className="text-white/55 text-xs md:text-sm mt-1.5">
            Hoodie in white or blue{extra ? ` · ${extra.name}` : ""}
          </p>
        </div>
        <div className="shrink-0 flex items-baseline gap-2 lg:flex-col lg:items-end lg:gap-0">
          <p className="text-white text-xl lg:text-2xl font-bold lg:order-2">{formatUSD(offer.priceUSD)}</p>
          {saving > 0 && <p className="text-white/45 text-sm line-through lg:order-1">{formatUSD(worth!)}</p>}
        </div>
      </div>
    </Link>
  );
}

/** The price on a gold gift tag, hung from the top of the photo. */
function GiftTag({ price }: { price: number }) {
  return (
    <div className="absolute top-0 left-5 md:left-6 flex flex-col items-center pointer-events-none" aria-hidden>
      <span className="block w-px h-5 md:h-7" style={{ background: GOLD }} />
      <span
        className="relative block pl-4 pr-3 pt-3 pb-2.5 text-[#0B3E80] font-bold text-base sm:text-sm lg:text-lg leading-none shadow-md -rotate-6 origin-top"
        style={{
          background: GOLD,
          clipPath: "polygon(50% 0, 100% 14%, 100% 100%, 0 100%, 0 14%)",
        }}
      >
        <span className="absolute left-1/2 top-[5px] -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white" />
        <span className="block pt-1">{formatUSD(price).replace(".00", "")}</span>
      </span>
    </div>
  );
}

function Star() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
    </svg>
  );
}

// Fixed positions, so server and browser render the same flakes.
const FLAKES = Array.from({ length: 30 }, (_, i) => {
  const r = (n: number) => ((i * 9301 + n * 49297) % 233280) / 233280;
  return {
    left: `${(r(1) * 100).toFixed(2)}%`,
    size: 3 + Math.round(r(2) * 4),
    duration: 14 + Math.round(r(3) * 16),
    delay: -Math.round(r(4) * 30),
    opacity: 0.25 + r(5) * 0.45,
  };
});

/**
 * Slow snowfall. Each flake rides a full-height column, so the fall is a
 * transform on the column (cheap) and spans the whole band at any height.
 * Still for anyone who prefers reduced motion (see globals.css).
 */
function Snow() {
  return (
    <div aria-hidden className="absolute inset-0 -z-10 pointer-events-none">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="snow-column absolute top-0 h-full"
          style={{
            left: f.left,
            width: f.size,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        >
          <span
            className="block rounded-full bg-white"
            style={{
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              boxShadow: `0 0 ${f.size * 2}px rgba(255,255,255,0.7)`,
            }}
          />
        </span>
      ))}
    </div>
  );
}
