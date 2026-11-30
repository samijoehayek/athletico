// scripts/normalise-product-photo.mjs
//
// Frames a product photo the way every store photo is framed: on white,
// trimmed to the item, centred inside 1120×1400 on a 1280×1600 (4:5) canvas,
// JPEG q82. Transparent PNGs are put on white first.
//
//   node scripts/normalise-product-photo.mjs "<source image>" <name> [...more pairs]
//
// Writes public/store/products/<name>.jpg

import path from "node:path";
import sharp from "sharp";

const OUT = path.join(process.cwd(), "public/store/products");
const W = 1280;
const H = 1600;
const BOX = { width: 1120, height: 1400 };

const args = process.argv.slice(2);
if (args.length === 0 || args.length % 2) {
  console.error('usage: node scripts/normalise-product-photo.mjs "<source>" <name> [...]');
  process.exit(1);
}

for (let i = 0; i < args.length; i += 2) {
  const [src, name] = [args[i], args[i + 1]];
  // Two steps: within one pipeline sharp trims before it flattens, so a
  // transparent PNG's margins would never be cut.
  const onWhite = await sharp(src).flatten({ background: "#ffffff" }).toBuffer();
  const item = await sharp(onWhite).trim({ background: "#ffffff", threshold: 18 }).toBuffer();
  const { data, info } = await sharp(item)
    .resize(BOX.width, BOX.height, { fit: "inside", withoutEnlargement: false })
    .toBuffer({ resolveWithObject: true });
  const out = path.join(OUT, `${name}.jpg`);
  await sharp({ create: { width: W, height: H, channels: 3, background: "#ffffff" } })
    .composite([
      { input: data, left: Math.round((W - info.width) / 2), top: Math.round((H - info.height) / 2) },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(out);
  console.log("wrote", path.relative(process.cwd(), out), `(${info.width}×${info.height} item)`);
}
