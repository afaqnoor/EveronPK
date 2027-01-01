// Android notification badge (the small status-bar icon): Android shows only its shape, in white, so it
// must be a single-colour mark on a transparent background. Made from the white Everon mark.
// Run: node scripts/make-badge.mjs  → public/admin/badge-96.png (used by public/admin/sw.js)
import sharp from "sharp";
import { readFileSync } from "node:fs";

const SIZE = 96;
const PAD = 2;
const mark = await sharp(readFileSync("public/brand/everon-mark-white.svg"), { density: 600 })
  .resize(SIZE - PAD * 2, SIZE - PAD * 2, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();
await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: mark, gravity: "center" }])
  .png()
  .toFile("public/admin/badge-96.png");
console.log("public/admin/badge-96.png");
