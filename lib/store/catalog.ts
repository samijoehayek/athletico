// lib/store/catalog.ts
//
// The catalogue is a file, not a database. Editing a price is a one-line change
// and a deploy, and every change is recorded in git. Stock is set by hand —
// at three to four orders a day that is more accurate than an automated count.
//
// SOURCE: the club's "merch price list.xlsx" and product photos (Nov 2026).
// Names and prices are the club's. Clothing sizes come from the supplier's
// size chart (lib/store/sizes.ts).

import { ADULT_SIZES, KIDS_SIZES } from "./sizes";
import type { Category, Product } from "./types";

export const CATEGORIES: { id: Category | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "kits", label: "Kits" },
  { id: "thermals", label: "Thermals" },
  { id: "bags", label: "Bags" },
  { id: "cheer", label: "Cheer Section" },
  { id: "winter", label: "Winter Collection" },
  { id: "training", label: "Training" },
  { id: "gadgets", label: "Gadgets" },
  { id: "casuals", label: "Casuals" },
];

/**
 * Kids' sizes by height in cm, then adults' S–3XL: the chart's ASIA column.
 * Size 110 (EU 4) is made only for the Blue Kit (club, Dec 2026), so everything
 * else starts at 120.
 */
const ADULT = ADULT_SIZES;
const CLOTHING = [...KIDS_SIZES.filter((s) => s !== "110"), ...ADULT_SIZES];
const CLOTHING_FROM_110 = [...KIDS_SIZES, ...ADULT_SIZES];
const SOCKS = ["KIDS", "ADULT"];
const ONE_SIZE = ["ONE SIZE"];

/** Build a size run, marking any listed sizes as low or sold out. */
function sizes(
  prefix: string,
  run: string[],
  overrides: Record<string, "low" | "out"> = {},
): Product["variants"] {
  return run.map((size) => ({
    size,
    sku: `${prefix}-${size.replace(/\s+/g, "")}`,
    stock: overrides[size] ?? "in",
  }));
}

const img = (name: string) => `/store/products/${name}.jpg`;

// Swatch colours. "Blue" covers the club's royal blue garments; the training
// socks are a darker navy-blue, so they get their own swatch.
const BLUE = "#1F4FD1";
const NAVY_BLUE = "#1B2552";
const WHITE = "#FFFFFF";
const BLACK = "#111111";

/**
 * Name and number on the back of a kit: included in the kit's $70 (club, Dec
 * 2026), a name or surname of up to 10 letters, and 0–99. Each shirt has its own
 * back photo (the club's photo with the "NAME 10" placeholder taken out), so the
 * preview matches the shirt.
 */
function kitPrint(back: NonNullable<Product["personalisation"]>["back"]): Product["personalisation"] {
  return { priceUSD: 0, maxChars: 10, back };
}

/** Everything sold on its own. Packages built from these are added below. */
const RANGE: Product[] = [
  // ── Thermals ────────────────────────────────────────────────────────────
  {
    slug: "training-thermal-pant",
    name: "Training Thermal Pant",
    categories: ["thermals"],
    priceUSD: 30,
    images: [img("thermal-pant-blue")],
    colourways: [
      { id: "blue", name: "Blue", hex: BLUE, images: [img("thermal-pant-blue")] },
      { id: "white", name: "White", hex: WHITE, images: [img("thermal-pant-white")] },
    ],
    variants: sizes("ATH-THP", CLOTHING),
  },
  {
    slug: "training-thermal-top",
    name: "Training Thermal Top",
    categories: ["thermals"],
    priceUSD: 30,
    images: [img("thermal-top-blue")],
    colourways: [
      { id: "blue", name: "Blue", hex: BLUE, images: [img("thermal-top-blue")] },
      { id: "white", name: "White", hex: WHITE, images: [img("thermal-top-white")] },
    ],
    variants: sizes("ATH-THT", CLOTHING),
  },

  // ── Bags ────────────────────────────────────────────────────────────────
  {
    slug: "shoe-bag",
    name: "Shoe Bag",
    categories: ["bags"],
    priceUSD: 30,
    images: [img("shoe-bag")],
    variants: sizes("ATH-SHB", ONE_SIZE),
  },
  {
    slug: "back-bag",
    name: "Back Bag",
    categories: ["bags"],
    priceUSD: 40,
    images: [img("back-bag")],
    variants: sizes("ATH-BKB", ONE_SIZE),
  },
  {
    slug: "pencil-case",
    name: "Pencil Case",
    categories: ["bags"],
    priceUSD: 15,
    images: [img("pencil-case")],
    variants: sizes("ATH-PNC", ONE_SIZE),
  },

  // ── Cheer section ───────────────────────────────────────────────────────
  {
    slug: "fan-fanion",
    name: "Fan Fanion",
    categories: ["cheer"],
    priceUSD: 10,
    images: [img("fan-fanion")],
    variants: sizes("ATH-FAN", ONE_SIZE),
  },
  {
    slug: "cheer-parent-t-shirt",
    name: "Cheer Parent T-Shirt",
    categories: ["cheer"],
    priceUSD: 20,
    images: [img("cheer-tshirt-1")],
    // Same blue T-shirt, three back prints (photo 2 became "12th Player" in the
    // club's Nov 2026 photos).
    optionLabel: "Design",
    colourways: [
      { id: "raise-champions", name: "I Raise Champions", hex: BLUE, images: [img("cheer-tshirt-1")] },
      { id: "since-2006", name: "Athletico S.C. Since 2006", hex: BLUE, images: [img("cheer-tshirt-3")] },
      { id: "12th-player", name: "12th Player", hex: BLUE, images: [img("cheer-tshirt-2")] },
    ],
    // A parents' shirt, so adult sizes only.
    variants: sizes("ATH-CHT", ADULT),
  },
  {
    slug: "fan-scarf",
    name: "Fan Scarf",
    categories: ["cheer"],
    priceUSD: 15,
    images: [img("fan-scarf")],
    variants: sizes("ATH-SCF", ONE_SIZE),
  },
  {
    // Listed under both Cheer ($30) and Casuals ($35). Confirmed as one polo at $35.
    slug: "short-sleeve-polo",
    name: "Short Sleeve Polo",
    categories: ["cheer", "casuals"],
    priceUSD: 35,
    images: [img("short-sleeve-polo")],
    variants: sizes("ATH-POL", CLOTHING),
  },
  {
    slug: "field-cap",
    name: "Field Cap",
    categories: ["cheer", "gadgets"],
    priceUSD: 20,
    images: [img("field-cap")],
    variants: sizes("ATH-CAP", ONE_SIZE),
  },

  // ── Winter collection ───────────────────────────────────────────────────
  {
    slug: "tracksuit",
    name: "Tracksuit",
    categories: ["winter"],
    priceUSD: 55,
    images: [img("tracksuit")],
    variants: sizes("ATH-TRK", CLOTHING),
  },
  {
    slug: "waterproof-training-jacket",
    name: "Waterproof Training Jacket",
    categories: ["winter"],
    priceUSD: 35,
    images: [img("waterproof-jacket")],
    variants: sizes("ATH-JKT", CLOTHING),
  },
  {
    slug: "sweatshirt",
    name: "Sweatshirt",
    categories: ["winter"],
    priceUSD: 35,
    images: [img("sweatshirt")],
    variants: sizes("ATH-SWT", CLOTHING),
  },
  {
    slug: "hoodie",
    name: "Hoodie",
    categories: ["winter"],
    priceUSD: 35,
    images: [img("hoodie-white-1"), img("hoodie-white-2")],
    colourways: [
      // White: the club's own front and back shots, already on the site.
      { id: "white", name: "White", hex: WHITE, images: [img("hoodie-white-1"), img("hoodie-white-2")] },
      { id: "blue", name: "Blue", hex: BLUE, images: [img("hoodie-blue")] },
    ],
    variants: sizes("ATH-HOD", CLOTHING),
  },
  {
    slug: "sweat-pant",
    name: "Sweat Pant",
    categories: ["winter"],
    priceUSD: 30,
    images: [img("sweat-pant")],
    variants: sizes("ATH-SWP", CLOTHING),
  },
  {
    slug: "half-zip",
    name: "Half Zip",
    categories: ["winter"],
    priceUSD: 70,
    images: [img("half-zip")],
    variants: sizes("ATH-HZP", CLOTHING),
  },

  // ── Training ────────────────────────────────────────────────────────────
  {
    slug: "training-socks",
    name: "Training Socks",
    categories: ["training"],
    priceUSD: 10,
    images: [img("training-socks-blue")],
    colourways: [
      { id: "blue", name: "Blue", hex: NAVY_BLUE, images: [img("training-socks-blue")] },
      { id: "white", name: "White", hex: WHITE, images: [img("training-socks-white")] },
    ],
    variants: sizes("ATH-SOC", SOCKS),
  },
  {
    slug: "socks-sleeve",
    name: "Socks Sleeve",
    categories: ["training"],
    priceUSD: 12,
    images: [img("sock-sleeves-blue")],
    colourways: [
      { id: "blue", name: "Blue", hex: BLUE, images: [img("sock-sleeves-blue")] },
      { id: "white", name: "White", hex: WHITE, images: [img("sock-sleeves-white")] },
    ],
    variants: sizes("ATH-SLV", SOCKS),
  },
  {
    slug: "techshirt",
    name: "Techshirt",
    categories: ["training"],
    priceUSD: 35,
    images: [img("techshirt")],
    variants: sizes("ATH-TEC", CLOTHING),
  },
  {
    slug: "tech-sleeveless",
    name: "Tech Sleeveless",
    categories: ["training"],
    priceUSD: 30,
    images: [img("tech-sleeveless")],
    variants: sizes("ATH-TSL", CLOTHING),
  },
  {
    slug: "water-bottle",
    name: "Water Bottle",
    categories: ["training", "gadgets"],
    priceUSD: 20,
    images: [img("water-bottle")],
    variants: sizes("ATH-BTL", ONE_SIZE),
  },

  // ── Athletico gadgets ───────────────────────────────────────────────────
  {
    slug: "face-towel",
    name: "Face Towel",
    categories: ["gadgets"],
    priceUSD: 10,
    images: [img("face-towel")],
    variants: sizes("ATH-TWL", ONE_SIZE),
  },
  {
    slug: "microfiber-towel",
    name: "Microfiber Towel",
    categories: ["gadgets"],
    priceUSD: 20,
    images: [img("microfiber-towel")],
    variants: sizes("ATH-MFT", ONE_SIZE),
  },

  // ── Casuals ─────────────────────────────────────────────────────────────
  {
    slug: "cotton-shirt",
    name: "Cotton Shirt",
    categories: ["casuals"],
    priceUSD: 30,
    images: [img("cotton-shirt")],
    variants: sizes("ATH-CTS", CLOTHING),
  },
  {
    slug: "cotton-short",
    name: "Cotton Short",
    categories: ["casuals"],
    priceUSD: 30,
    images: [img("cotton-short")],
    variants: sizes("ATH-CSH", CLOTHING),
  },

  // ── Kits ────────────────────────────────────────────────────────────────
  // The price list's four kits. White and blue are separate products because
  // their size runs differ (only the blue kit comes in 110); the two goalkeeper
  // kits share one. The white kit is the new design and the default.
  {
    slug: "white-kit",
    name: "White Kit",
    categories: ["kits"],
    priceUSD: 70,
    images: [img("kit-white"), img("kit-white-short")],
    variants: sizes("ATH-KTW", CLOTHING),
    details: ["Includes shirt, short and socks"],
    personalisation: kitPrint({ image: img("kit-back-white"), printColor: "#042F85", printTop: 32 }),
  },
  {
    slug: "blue-kit",
    name: "Blue Kit",
    categories: ["kits"],
    priceUSD: 70,
    images: [img("kit-blue"), img("kit-blue-short")],
    variants: sizes("ATH-KTB", CLOTHING_FROM_110),
    details: ["Includes shirt, short and socks"],
    personalisation: kitPrint({ image: img("kit-back-blue"), printColor: "#FFFFFF", printTop: 22.5 }),
  },
  {
    slug: "goalkeeper-kit",
    name: "Goalkeeper Kit",
    categories: ["kits"],
    priceUSD: 70,
    images: [img("goalkeeper-kit-orange"), img("goalkeeper-kit-orange-short")],
    colourways: [
      {
        id: "orange",
        name: "Orange",
        hex: "#F26A1B",
        images: [img("goalkeeper-kit-orange"), img("goalkeeper-kit-orange-short")],
        back: { image: img("kit-back-orange"), printColor: "#FFFFFF", printTop: 31.9 },
      },
      {
        id: "black",
        name: "Black",
        hex: BLACK,
        images: [img("goalkeeper-kit-black"), img("goalkeeper-kit-black-short")],
        back: { image: img("kit-back-black"), printColor: "#FFFFFF", printTop: 36 },
      },
    ],
    variants: sizes("ATH-GKK", CLOTHING),
    details: ["Includes shirt, short and socks"],
    personalisation: kitPrint({ image: img("kit-back-orange"), printColor: "#FFFFFF", printTop: 31.9 }),
  },
];

// ── Packages ──────────────────────────────────────────────────────────────
// Several items sold as one line, so the order sheet reads e.g. "HOODIE + CAP"
// with the size and colour. The first item sets the colours, sizes and stock
// (the customer picks those); the others are one size. Nothing can be ordered
// once one of the others sells out.

function pack(opts: {
  slug: string;
  name: string;
  parts: string[];
  priceUSD: number;
  sku: string;
  label: string;
  /** The package's own picture, per colour of the first item when it has colours. */
  image: (colourId?: string) => string;
  initials?: NonNullable<Product["bundle"]>["initials"];
  worthUSD?: number;
  featured?: boolean;
}): Product {
  const [main, ...rest] = opts.parts.map((s) => RANGE.find((p) => p.slug === s)!);
  const restOut = rest.some((p) => p.variants.every((v) => v.stock === "out"));
  const restImages = rest.flatMap((p) => p.images.slice(0, 1));
  return {
    slug: opts.slug,
    name: opts.name,
    categories: main.categories,
    priceUSD: opts.priceUSD,
    // The package's picture first, then each item on its own.
    images: [opts.image(main.colourways?.[0]?.id), ...main.images.slice(0, 1), ...restImages],
    colourways: main.colourways?.map((c) => ({
      ...c,
      images: [opts.image(c.id), ...c.images, ...restImages],
    })),
    variants: main.variants.map((v) => ({
      size: v.size,
      sku: `${opts.sku}-${v.size.replace(/\s+/g, "")}`,
      stock: restOut ? "out" : v.stock,
    })),
    bundle: { includes: opts.parts, label: opts.label, initials: opts.initials, worthUSD: opts.worthUSD },
    featured: opts.featured,
  };
}

// Price list: "WINTER PACKAGE (windbreaker, backpack, micro fiber towel)". The
// windbreaker is the waterproof training jacket. Initials on the jacket and the
// bag are included in the $90 (club, Dec 2026). It's the season's highlight, so
// it takes the featured band and leads the Winter Collection.
const WINTER_PACKAGE = pack({
  slug: "winter-package",
  name: "Winter Package",
  parts: ["waterproof-training-jacket", "back-bag", "microfiber-towel"],
  priceUSD: 90,
  sku: "ATH-WPK",
  label: "Winter package",
  image: () => img("winter-package"),
  initials: {
    maxChars: 3,
    items: [
      { slug: "waterproof-training-jacket", label: "Jacket" },
      { slug: "back-bag", label: "Bag" },
    ],
  },
  // Shown as worth $105: the three items plus the initials on two of them (club, Dec 2026).
  worthUSD: 105,
  featured: true,
});

/** The store grid: the range, with the Winter Package first in its section. */
export const PRODUCTS: Product[] = RANGE.flatMap((p) => (p.slug === "tracksuit" ? [WINTER_PACKAGE, p] : [p]));

/** The kits shown large under the Christmas band, in the club's order. */
export const OFFICIAL_KITS = ["white-kit", "blue-kit", "goalkeeper-kit"]
  .map((slug) => RANGE.find((p) => p.slug === slug))
  .filter((p): p is Product => Boolean(p));

// ── Christmas offers ──────────────────────────────────────────────────────
// Shown in their own band at the top of the store, not in the grid. Each is
// the hoodie (customer picks colour and size) plus a one-size item, sold as a
// single line so the order sheet reads "HOODIE + CAP", size, colour.

/** Set to false after the season to take the offers off the site. */
export const CHRISTMAS_OFFERS_ON = true;

/** Each offer costs this much less than its two items bought separately. */
const CHRISTMAS_DISCOUNT_USD = 5;

function christmasOffer(slug: string, name: string, extraSlug: string, skuCode: string): Product {
  const parts = ["hoodie", extraSlug];
  const separately = parts.reduce((sum, s) => sum + RANGE.find((p) => p.slug === s)!.priceUSD, 0);
  return pack({
    slug,
    name,
    parts,
    priceUSD: separately - CHRISTMAS_DISCOUNT_USD,
    sku: `ATH-XMS-${skuCode}`,
    label: "Christmas offer",
    image: (colour) => img(`offer-${slug}-${colour}`),
  });
}

export const OFFERS: Product[] = CHRISTMAS_OFFERS_ON
  ? [
      christmasOffer("christmas-hoodie-cap", "Hoodie + Cap", "field-cap", "CAP"),
      christmasOffer("christmas-hoodie-bottle", "Hoodie + Water Bottle", "water-bottle", "BTL"),
      christmasOffer("christmas-hoodie-scarf", "Hoodie + Scarf", "fan-scarf", "SCF"),
    ]
  : [];

/** Every product with a page: the range plus any seasonal offers. */
export const ALL_PRODUCTS: Product[] = [...PRODUCTS, ...OFFERS];

export function getProduct(slug: string): Product | undefined {
  return ALL_PRODUCTS.find((p) => p.slug === slug);
}

/** What the items in an offer cost bought one by one. */
export function bundleWorthUSD(product: Product): number | null {
  if (!product.bundle) return null;
  if (product.bundle.worthUSD !== undefined) return product.bundle.worthUSD;
  return product.bundle.includes.reduce((sum, s) => sum + (getProduct(s)?.priceUSD ?? 0), 0);
}

/**
 * The option a product opens on: the first one with its own photo, so the
 * picture a customer lands on always matches the colour that's selected.
 */
export function defaultColourwayId(product: Product): string | undefined {
  return (product.colourways?.find((c) => !c.photoOf) ?? product.colourways?.[0])?.id;
}

export function getFeatured(): Product[] {
  return PRODUCTS.filter((p) => p.featured);
}

export function categoryLabel(id: Category): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function getRelated(slug: string, limit = 4): Product[] {
  const product = getProduct(slug);
  if (!product) return [];
  // An offer suggests the items it's made of, then the other offers.
  if (product.bundle) {
    const parts = product.bundle.includes.map(getProduct).filter((p): p is Product => Boolean(p));
    return [...parts, ...OFFERS.filter((o) => o.slug !== slug)].slice(0, limit);
  }
  const shares = (p: Product) => p.categories.some((c) => product.categories.includes(c));
  const sameCategory = PRODUCTS.filter((p) => p.slug !== slug && shares(p));
  const filler = PRODUCTS.filter((p) => p.slug !== slug && !shares(p));
  return [...sameCategory, ...filler].slice(0, limit);
}

/** A product is orderable only if at least one variant is in stock. */
export function isOrderable(product: Product): boolean {
  return product.variants.some((v) => v.stock !== "out");
}
