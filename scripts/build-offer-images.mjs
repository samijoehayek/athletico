// scripts/build-offer-images.mjs
//
// Builds the pictures of the store's bundles, on white, in the store's
// 1280×1600 frame: each Christmas offer (the hoodie in each colour with the
// offer's extra item) and the Winter Package (jacket, back bag, towel).
// Re-run after replacing any of the source photos:
//
//   node scripts/build-offer-images.mjs
//
// Writes public/store/products/offer-<offer slug>-<colour>.jpg and
// public/store/products/winter-package.jpg

import path from "node:path";
import sharp from "sharp";

const DIR = path.join(process.cwd(), "public/store/products");
const W = 1280;
const H = 1600;

// Blue only: the white hoodie is off the store (Dec 2026).
const HOODIES = { blue: "hoodie-blue.jpg" };

// Where each item sits in the frame: { left, top, width, height } boxes the
// item is fitted into and centred in. Boxes don't overlap.
const OFFERS = [
  {
    slug: "christmas-hoodie-cap",
    extra: "field-cap.jpg",
    hoodieBox: { left: 70, top: 130, width: 820, height: 1180 },
    extraBox: { left: 760, top: 930, width: 480, height: 480 },
  },
  {
    slug: "christmas-hoodie-bottle",
    extra: "water-bottle.jpg",
    hoodieBox: { left: 60, top: 170, width: 800, height: 1200 },
    extraBox: { left: 900, top: 330, width: 320, height: 1040 },
  },
  {
    slug: "christmas-hoodie-scarf",
    extra: "fan-scarf.jpg",
    hoodieBox: { left: 190, top: 80, width: 900, height: 1080 },
    extraBox: { left: 90, top: 1230, width: 1100, height: 280 },
  },
];

/** The item cut to its own outline (the photos are on white), fitted into a box. */
async function fitted(file, box) {
  // Some photos sit on 253 grey rather than pure white; lift that to white so
  // no faint box shows around the item. Trimmed in a second step: within one
  // pipeline sharp trims before it flattens and adjusts.
  const onWhite = await sharp(path.join(DIR, file))
    .flatten({ background: "#ffffff" })
    .linear(255 / 250, 0)
    .toBuffer();
  const trimmed = await sharp(onWhite).trim({ background: "#ffffff", threshold: 18 }).toBuffer();
  const { data, info } = await sharp(trimmed)
    .resize(box.width, box.height, { fit: "inside" })
    .toBuffer({ resolveWithObject: true });
  return {
    input: data,
    left: Math.round(box.left + (box.width - info.width) / 2),
    top: Math.round(box.top + (box.height - info.height) / 2),
    // White multiplies to nothing, so each item's white surround never covers the other.
    blend: "multiply",
  };
}

for (const offer of OFFERS) {
  for (const [colour, hoodie] of Object.entries(HOODIES)) {
    const layers = [await fitted(hoodie, offer.hoodieBox), await fitted(offer.extra, offer.extraBox)];
    const out = path.join(DIR, `offer-${offer.slug}-${colour}.jpg`);
    await sharp({ create: { width: W, height: H, channels: 3, background: "#ffffff" } })
      .composite(layers)
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(out);
    console.log("wrote", path.relative(process.cwd(), out));
  }
}

// Winter Package: the jacket large on the left, the bag and towel stacked right.
const PACKAGE = [
  ["waterproof-jacket.jpg", { left: 50, top: 220, width: 720, height: 1160 }],
  ["back-bag.jpg", { left: 800, top: 150, width: 430, height: 640 }],
  ["microfiber-towel.jpg", { left: 860, top: 850, width: 310, height: 600 }],
];
const packageOut = path.join(DIR, "winter-package.jpg");
await sharp({ create: { width: W, height: H, channels: 3, background: "#ffffff" } })
  .composite(await Promise.all(PACKAGE.map(([file, box]) => fitted(file, box))))
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(packageOut);
console.log("wrote", path.relative(process.cwd(), packageOut));
