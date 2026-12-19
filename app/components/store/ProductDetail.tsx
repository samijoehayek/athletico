"use client";

// app/components/store/ProductDetail.tsx
// Two columns on desktop: the gallery stays pinned while the right column
// scrolls through sizing, details and collection.

import Link from "next/link";
import { useMemo, useState } from "react";
import { bundleWorthUSD, defaultColourwayId, getProduct } from "@/lib/store/catalog";
import { useCart } from "@/lib/store/cart-context";
import { COLLECTION_ETA, formatUSD, sanitiseInitials } from "@/lib/store/pricing";
import type { Product } from "@/lib/store/types";
import KitCustomiser, { isBlocked, type PersonalisationValue } from "./KitCustomiser";
import ProductGallery from "./ProductGallery";
import { isKidsSize, usesSizeChart } from "@/lib/store/sizes";
import SizeGuideDrawer from "./SizeGuideDrawer";

export default function ProductDetail({ product }: { product: Product }) {
  const { add } = useCart();
  const [colourwayId, setColourwayId] = useState(defaultColourwayId(product));
  const [size, setSize] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [attemptedAdd, setAttemptedAdd] = useState(false);
  // Package initials (the Winter Package's jacket and bag), free.
  const initialsSpec = product.bundle?.initials;
  const [initials, setInitials] = useState<Record<string, string>>({});
  const [personal, setPersonal] = useState<PersonalisationValue>({
    enabled: false,
    name: "",
    number: "",
  });

  const colourway = product.colourways?.find((c) => c.id === colourwayId);
  const images = colourway?.images ?? product.images;
  const optionLabel = product.optionLabel ?? "Colour";
  const selectedVariant = product.variants.find((v) => v.size === size);
  const soldOut = product.variants.every((v) => v.stock === "out");
  const sizes = product.variants.map((v) => v.size);
  const hasSizeGuide = usesSizeChart(sizes);
  // Kids' sizes are numbers (height in cm), adults' are letters. When a product
  // comes in both, they're shown as two labelled rows so the numbers don't read
  // as adult sizes.
  const kids = product.variants.filter((v) => isKidsSize(v.size));
  const adults = product.variants.filter((v) => !isKidsSize(v.size));
  const sizeGroups =
    kids.length > 0 && adults.length > 0
      ? [
          { label: "Kids · height in cm", variants: kids },
          { label: "Adults", variants: adults },
        ]
      : [{ label: null, variants: product.variants }];

  // A seasonal offer: what's in it, and what it would cost bought separately.
  const worth = bundleWorthUSD(product);
  const saving = worth !== null && worth > product.priceUSD ? worth - product.priceUSD : 0;
  const included = product.bundle?.includes.map((s) => getProduct(s)).filter((p) => p !== undefined) ?? [];

  const personalisationBlocked = personal.enabled && isBlocked(personal.name);
  const personalisationEmpty = personal.enabled && !personal.name && !personal.number;

  const unitPrice = useMemo(() => {
    const extra = personal.enabled && product.personalisation && !personalisationEmpty
      ? product.personalisation.priceUSD
      : 0;
    return product.priceUSD + extra;
  }, [product, personal.enabled, personalisationEmpty]);

  const canAdd =
    !soldOut && !!selectedVariant && selectedVariant.stock !== "out" && !personalisationBlocked;

  function handleAdd() {
    setAttemptedAdd(true);
    if (!canAdd || !size) return;
    add({
      slug: product.slug,
      size,
      colourwayId,
      qty: 1,
      personalisation:
        personal.enabled && !personalisationEmpty
          ? { name: personal.name, number: personal.number }
          : undefined,
      initials: Object.values(initials).some(Boolean)
        ? Object.fromEntries(Object.entries(initials).filter(([, v]) => v))
        : undefined,
    });
  }

  return (
    <section className="w-full bg-[#F1EAEA] px-6 md:px-12 lg:px-16 py-10 md:py-14">
      <div className="max-w-screen-2xl mx-auto">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs uppercase tracking-widest text-[#0B3E80]/50">
          <Link href="/store" className="hover:text-[#0B3E80] transition-colors">
            Store
          </Link>
          <span className="mx-2">/</span>
          <span className="text-[#0B3E80]/80">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          <div className="lg:sticky lg:top-8">
            {/* Remount on colourway change so the gallery resets to its first image. */}
            <ProductGallery key={colourwayId ?? "default"} images={images} alt={product.name} />
          </div>

          <div>
            {product.bundle && (
              <p className="text-[#2B87C8] text-xs font-bold uppercase tracking-[0.22em] mb-3">
                {product.bundle.label}
              </p>
            )}
            <h1 className="text-[#0B3E80] font-extrabold uppercase text-3xl sm:text-4xl md:text-5xl leading-[0.95]">
              {product.name}
            </h1>
            <p className="text-[#0B3E80] font-bold text-2xl md:text-3xl mt-4">
              {formatUSD(unitPrice)}
              {saving > 0 && (
                <span className="ml-3 align-middle text-[#0B3E80]/45 text-base md:text-lg font-medium line-through">
                  {formatUSD(worth!)}
                </span>
              )}
            </p>
            {saving > 0 && (
              <p className="text-[#0B3E80]/70 text-sm mt-1">
                You save {formatUSD(saving)}
                {product.bundle?.initials ? ", with the initials included." : " on buying them separately."}
              </p>
            )}

            {included.length > 0 && (
              <div className="mt-6 border-l-2 border-[#2B87C8] pl-4">
                <p className="text-[#0B3E80]/60 text-xs uppercase tracking-wider mb-2">Includes</p>
                <ul className="space-y-1 text-[#0B3E80] text-sm">
                  {included.map((p, i) => (
                    <li key={p.slug}>
                      <span className="font-bold">{p.name}</span>
                      <span className="text-[#0B3E80]/60">
                        {i > 0
                          ? " · one size"
                          : p.colourways && p.colourways.length > 1
                            ? " · choose the colour and size below"
                            : " · choose the size below"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.colourways && product.colourways.length > 1 && (
              <div className="mt-8">
                <p className="text-[#0B3E80]/60 text-xs uppercase tracking-wider mb-3">
                  {optionLabel} — <span className="text-[#0B3E80]">{colourway?.name}</span>
                </p>
                {optionLabel === "Design" ? (
                  // Designs differ by print, not colour, so they're named buttons
                  // styled like the size buttons below rather than swatches.
                  <div className="flex flex-wrap gap-2">
                    {product.colourways.map((c) => {
                      const active = c.id === colourwayId;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setColourwayId(c.id)}
                          aria-pressed={active}
                          className={`px-4 h-12 text-xs font-bold uppercase tracking-wider border transition-all ${
                            active
                              ? "bg-[#0B3E80] text-white border-[#0B3E80]"
                              : "border-[#0B3E80]/30 text-[#0B3E80] hover:border-[#0B3E80] hover:bg-[#0B3E80]/5"
                          }`}
                        >
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex gap-3">
                    {product.colourways.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setColourwayId(c.id)}
                        aria-label={c.name}
                        aria-pressed={c.id === colourwayId}
                        className={`w-9 h-9 border transition-all ${
                          c.id === colourwayId
                            ? "border-[#0B3E80] ring-1 ring-[#0B3E80] ring-offset-2 ring-offset-[#F1EAEA]"
                            : "border-[#0B3E80]/25 hover:border-[#0B3E80]"
                        }`}
                        style={{
                          background: c.hexSecondary
                            ? `linear-gradient(135deg, ${c.hex} 50%, ${c.hexSecondary} 50%)`
                            : c.hex,
                        }}
                      />
                    ))}
                  </div>
                )}
                {/* This colour has no photo of its own yet; say which one is shown. */}
                {colourway?.photoOf && (
                  <p className="text-[#0B3E80]/60 text-xs mt-3">
                    Photo shows the {colourway.photoOf.toLowerCase()} version.
                  </p>
                )}
              </div>
            )}

            <div className="mt-8">
              <div className="flex items-baseline justify-between mb-3">
                <p className="text-[#0B3E80]/60 text-xs uppercase tracking-wider">Size</p>
                {hasSizeGuide && (
                  <button
                    type="button"
                    onClick={() => setGuideOpen(true)}
                    className="text-[#2B87C8] text-xs uppercase tracking-wider underline underline-offset-4 hover:text-[#0B3E80] transition-colors"
                  >
                    Size guide
                  </button>
                )}
              </div>
              <div className="space-y-4">
                {sizeGroups.map((group) => (
                  <div key={group.label ?? "all"}>
                    {group.label && (
                      <p className="text-[#0B3E80]/45 text-[11px] uppercase tracking-wider mb-2">{group.label}</p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {group.variants.map((v) => {
                        const out = v.stock === "out";
                        const active = v.size === size;
                        return (
                          <button
                            key={v.sku}
                            type="button"
                            disabled={out}
                            onClick={() => setSize(v.size)}
                            aria-pressed={active}
                            className={`min-w-[3rem] px-3 h-12 text-sm font-medium border transition-all ${
                              out
                                ? "border-[#0B3E80]/15 text-[#0B3E80]/30 line-through cursor-not-allowed"
                                : active
                                  ? "bg-[#0B3E80] text-white border-[#0B3E80]"
                                  : "border-[#0B3E80]/30 text-[#0B3E80] hover:border-[#0B3E80] hover:bg-[#0B3E80]/5"
                            }`}
                          >
                            {v.size}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              {selectedVariant?.stock === "low" && (
                <p className="text-[#0B3E80]/60 text-xs mt-2">Only a few left in this size.</p>
              )}
              {attemptedAdd && !size && !soldOut && (
                <p className="text-[#c0392b] text-xs mt-2" role="alert">
                  Please choose a size.
                </p>
              )}
            </div>

            {initialsSpec && (
              <div className="mt-8 border border-[#0B3E80]/20 bg-white px-5 py-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[#0B3E80] font-bold uppercase text-sm tracking-wide">Initials</p>
                  <span className="bg-[#FFE400] text-[#0B3E80] text-xs font-bold px-2.5 py-1">Included</span>
                </div>
                <p className="text-[#0B3E80]/60 text-xs mt-1.5 mb-4">
                  Optional. Up to {initialsSpec.maxChars} letters on each, at no extra cost.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {initialsSpec.items.map((target) => (
                    <label key={target.slug} className="block">
                      <span className="block text-[#0B3E80]/60 text-xs uppercase tracking-wider mb-1.5">
                        {target.label}
                      </span>
                      <input
                        type="text"
                        value={initials[target.slug] ?? ""}
                        onChange={(e) =>
                          setInitials((prev) => ({
                            ...prev,
                            [target.slug]: sanitiseInitials(e.target.value, initialsSpec.maxChars),
                          }))
                        }
                        autoComplete="off"
                        placeholder="ABC"
                        aria-label={`${target.label} initials`}
                        className="w-full border border-[#0B3E80]/30 focus:border-[#0B3E80] outline-none px-3 py-2.5 text-[#0B3E80] font-bold uppercase tracking-[0.2em] bg-white"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {product.personalisation && (
              <div className="mt-8">
                <KitCustomiser
                  personalisation={product.personalisation}
                  back={colourway?.back ?? product.personalisation.back}
                  value={personal}
                  onChange={setPersonal}
                  productName={product.name}
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleAdd}
              disabled={soldOut}
              className={`w-full mt-8 py-5 font-bold uppercase text-sm tracking-[0.14em] transition-colors ${
                soldOut
                  ? "bg-[#0B3E80]/20 text-[#0B3E80]/50 cursor-not-allowed"
                  : "bg-[#0B3E80] text-white hover:bg-[#2B87C8]"
              }`}
            >
              {soldOut ? "Sold out" : "Add to bag"}
            </button>

            {personalisationBlocked && (
              <p className="text-[#c0392b] text-xs mt-2" role="alert">
                Please choose a different name before adding to your bag.
              </p>
            )}

            <div className="mt-10 border-t border-[#0B3E80]/15">
              {/* Only when the club supplies material / fit details for the item. */}
              {product.details && product.details.length > 0 && (
                <Accordion title="Details & care" defaultOpen>
                  <ul className="space-y-1.5 list-disc pl-4 marker:text-[#2B87C8]">
                    {product.details.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </Accordion>
              )}
              <Accordion title="Collection">
                <p>Free collection from your club branch. {COLLECTION_ETA}.</p>
              </Accordion>
            </div>
          </div>
        </div>
      </div>

      {hasSizeGuide && (
        <SizeGuideDrawer
          open={guideOpen}
          onClose={() => setGuideOpen(false)}
          sizes={sizes}
          selected={size}
        />
      )}
    </section>
  );
}

function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#0B3E80]/15">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between py-4 text-left text-[#0B3E80] font-bold uppercase text-sm tracking-wide hover:text-[#2B87C8] transition-colors"
      >
        {title}
        <span className="text-xl leading-none" aria-hidden>
          {open ? "−" : "+"}
        </span>
      </button>
      {open && <div className="pb-5 text-[#0B3E80]/70 text-sm leading-relaxed">{children}</div>}
    </div>
  );
}
