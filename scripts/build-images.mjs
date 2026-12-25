// Builds the responsive product images.
//   npm run images            (also runs automatically before `npm run build`)
//
// Source images live in assets/images (JPG, PNG, WebP or SVG, ideally square and at least 1280 px).
// For each one this writes AVIF + WebP copies at several widths into public/img, with a content
// hash in the file name so hosts can cache them forever, and records the sizes in
// src/data/image-manifest.json, which the <Img> component reads.
//
// It is incremental: an image is only re-encoded when its source file changes.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "assets", "images");
const OUT = join(ROOT, "public", "img");
const MANIFEST = join(ROOT, "src", "data", "image-manifest.json");

// Widths cover phone thumbnails up to the desktop product gallery on a retina screen.
const WIDTHS = [160, 320, 480, 640, 960, 1280];
const AVIF = { quality: 52, effort: 5 };
const WEBP = { quality: 78, effort: 5 };
// Bump when the encoder settings change, so every image is rebuilt.
const VERSION = "1";

const list = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? list(p) : /\.(jpe?g|png|webp|svg)$/i.test(name) ? [p] : [];
  });

/**
 * Is this a studio shot on a white background? True when nearly all of a thin band round the edge is
 * near white. Product cards blend those into their grey panel; any other photo is shown as a photo.
 */
async function onWhite(img) {
  const S = 64;
  const { data } = await img.resize(S, S, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let edge = 0, light = 0;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) continue;
      const i = (y * S + x) * 3;
      edge++;
      if (Math.min(data[i], data[i + 1], data[i + 2]) >= 236) light++;
    }
  return light / edge >= 0.9;
}

const old = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
const manifest = {};
let built = 0;

for (const file of list(SRC).sort()) {
  const key = relative(SRC, file).replace(/\\/g, "/").replace(/\.[^.]+$/, "");
  const buf = readFileSync(file);
  const hash = createHash("sha1").update(VERSION).update(JSON.stringify([WIDTHS, AVIF, WEBP])).update(buf).digest("hex").slice(0, 8);
  const isSvg = extname(file).toLowerCase() === ".svg";
  // SVGs are rendered at a high density so the largest width is still sharp.
  const input = () => sharp(buf, isSvg ? { density: 300 } : {});
  const meta = await input().metadata();
  const size = Math.min(meta.width, meta.height, WIDTHS.at(-1));
  const widths = WIDTHS.filter((w) => w <= size);
  const outName = (w, ext) => join(OUT, `${key}.${hash}-${w}.${ext}`);

  const prev = old[key];
  const fresh = prev?.hash === hash && widths.every((w) => existsSync(outName(w, "avif")) && existsSync(outName(w, "webp")));
  if (!fresh) {
    mkdirSync(dirname(outName(0, "x")), { recursive: true });
    for (const w of widths) {
      const resized = () => input().resize(w, Math.round((w * meta.height) / meta.width), { fit: "cover" });
      await resized().avif(AVIF).toFile(outName(w, "avif"));
      await resized().webp(WEBP).toFile(outName(w, "webp"));
    }
    built++;
    console.log(`  built ${key} (${widths.join(", ")})`);
  }
  const ratio = meta.height / meta.width;
  const alpha = Boolean(meta.hasAlpha) || isSvg;
  const white = fresh && typeof prev.white === "boolean" ? prev.white : !alpha && (await onWhite(input()));
  manifest[key] = { w: widths.at(-1), h: Math.round(widths.at(-1) * ratio), hash, widths, alpha, white };
}

// remove files from older versions of each image, and images whose source was deleted
const keep = new Set(
  Object.entries(manifest).flatMap(([key, m]) => m.widths.flatMap((w) => ["avif", "webp"].map((ext) => `${key}.${m.hash}-${w}.${ext}`))),
);
let removed = 0;
if (existsSync(OUT)) {
  for (const rel of readdirSync(OUT, { recursive: true }).map((n) => String(n).replace(/\\/g, "/"))) {
    const f = join(OUT, rel);
    if (statSync(f).isFile() && !keep.has(rel)) {
      rmSync(f);
      removed++;
    }
  }
}

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
console.log(`images: ${Object.keys(manifest).length} sources, ${built} rebuilt, ${removed} stale files removed`);
