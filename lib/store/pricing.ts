// lib/store/pricing.ts
//
// The single source of truth for money. The browser imports this to render
// totals; the order route imports the SAME functions to recompute them from
// scratch. The browser is never trusted with a price — it sends product IDs
// and quantities, and the server works out what that actually costs.

import { getProduct } from "./catalog";
import type { CartLineInput, PricedCart, PricedLine } from "./types";

/** Every order is collected from a branch; there is no delivery. */
export const COLLECTION_ETA = "Ready for collection within 10–15 days";

export const MAX_QTY_PER_LINE = 10;

/**
 * Re-price a cart from the catalogue. Anything that cannot be resolved — a
 * product that no longer exists, a size that was removed, a variant that sold
 * out — is dropped and reported in `errors` rather than silently priced at zero.
 */
export function priceCart(items: CartLineInput[]): PricedCart {
  const lines: PricedLine[] = [];
  const errors: string[] = [];

  for (const item of items) {
    const product = getProduct(item.slug);
    if (!product) {
      errors.push(`"${item.slug}" is no longer available.`);
      continue;
    }

    const variant = product.variants.find((v) => v.size === item.size);
    if (!variant) {
      errors.push(`${product.name} is not available in size ${item.size}.`);
      continue;
    }
    if (variant.stock === "out") {
      errors.push(`${product.name} (${item.size}) has sold out.`);
      continue;
    }

    const qty = Math.floor(Number(item.qty));
    if (!Number.isFinite(qty) || qty < 1) {
      errors.push(`Invalid quantity for ${product.name}.`);
      continue;
    }
    const safeQty = Math.min(qty, MAX_QTY_PER_LINE);

    const colourway = item.colourwayId
      ? product.colourways?.find((c) => c.id === item.colourwayId)
      : undefined;
    // A colour that was taken off the store (the white hoodie, Dec 2026) can
    // still sit in a saved bag; say so rather than order it with no colour.
    if (item.colourwayId && !colourway) {
      errors.push(`${product.name} is no longer available in that colour.`);
      continue;
    }

    // Personalisation is only chargeable on products that actually offer it —
    // otherwise a crafted payload could attach a fee (or skip one) at will.
    let personalisation: CartLineInput["personalisation"];
    let personalisationFeeUSD = 0;
    if (item.personalisation && product.personalisation) {
      const name = String(item.personalisation.name ?? "")
        .toUpperCase()
        .replace(/[^A-Z .'-]/g, "")
        .slice(0, product.personalisation.maxChars)
        .trim();
      const number = String(item.personalisation.number ?? "").replace(/\D/g, "").slice(0, 2);
      if (name || number) {
        personalisation = { name, number };
        personalisationFeeUSD = product.personalisation.priceUSD;
      }
    }

    // Package initials (free): only on products that offer them, only for the
    // items that take them, letters only. They print as one line on the order
    // sheet, e.g. "JACKET AB / BAG CD".
    let initials: CartLineInput["initials"];
    const initialsSpec = product.bundle?.initials;
    if (initialsSpec && item.initials && typeof item.initials === "object") {
      const kept: Record<string, string> = {};
      const printed: string[] = [];
      for (const target of initialsSpec.items) {
        const raw = (item.initials as Record<string, unknown>)[target.slug];
        const letters = sanitiseInitials(raw, initialsSpec.maxChars);
        if (letters) {
          kept[target.slug] = letters;
          printed.push(`${target.label.toUpperCase()} ${letters}`);
        }
      }
      if (printed.length > 0) {
        initials = kept;
        personalisation = { name: printed.join(" / "), number: "" };
      }
    }

    const unitPriceUSD = product.priceUSD;
    const lineTotalUSD = (unitPriceUSD + personalisationFeeUSD) * safeQty;

    lines.push({
      slug: product.slug,
      size: variant.size,
      colourwayId: colourway?.id,
      colourwayName: colourway?.name,
      qty: safeQty,
      personalisation,
      initials,
      name: product.name,
      sku: variant.sku,
      image: colourway?.images[0] ?? product.images[0],
      unitPriceUSD,
      personalisationFeeUSD,
      lineTotalUSD,
    });
  }

  const subtotalUSD = round2(lines.reduce((sum, l) => sum + l.lineTotalUSD, 0));
  return { lines, subtotalUSD, errors };
}

/** Initials as printed: A–Z only, upper case, at most `max` letters. */
export function sanitiseInitials(raw: unknown, max: number): string {
  return String(raw ?? "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, max);
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatUSD(n: number): string {
  return `$${n.toFixed(2)}`;
}

/** Stable identity for a cart line — same product in a different size is a different line. */
export function lineKey(item: {
  slug: string;
  size: string;
  colourwayId?: string;
  personalisation?: { name: string; number: string };
  initials?: Record<string, string>;
}): string {
  const p = item.personalisation;
  const personal = p && (p.name || p.number) ? `${p.name}#${p.number}` : "";
  const initials = item.initials
    ? Object.keys(item.initials)
        .sort()
        .map((k) => `${k}=${item.initials![k]}`)
        .join(",")
    : "";
  return [item.slug, item.size, item.colourwayId ?? "", personal, initials].join("|");
}
