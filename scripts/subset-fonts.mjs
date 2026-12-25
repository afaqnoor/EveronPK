// Builds the site's web fonts.
//   npm run fonts            (also runs automatically before `npm run build`)
//
// The full fonts (Google's Latin files for Plus Jakarta Sans and Lora) live in
// assets/fonts. This keeps only the characters the site actually uses, and only the weights it uses,
// and writes the results to src/app/fonts, which layout.tsx loads. That halves the font download
// (about 64 KB to about 36 KB), and fonts are among the first things a phone downloads.
//
// Which characters: all of basic English (A–Z, a–z, 0–9, punctuation), a few typographic marks,
// and every other character that appears anywhere in src/ (product names, page text, and so on).
// So adding a product called "Café" automatically keeps the "é". Text a visitor types (a name in
// the checkout form, say) that uses a character outside the set is shown in the fallback font.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "assets", "fonts");
const OUT = join(ROOT, "src", "app", "fonts");

const FONTS = [
  // `axes` limits the weight range kept in the variable font; layout.tsx declares the same range.
  { from: "plus-jakarta-sans-latin-variable.woff2", to: "jakarta.woff2", axes: { wght: { min: 400, max: 800 } } },
  { from: "lora-latin-variable.woff2", to: "lora.woff2", axes: { wght: { min: 600, max: 700 } } },
];

// Basic Latin, plus marks used in typography and prices that may not be typed literally in src/.
const chars = new Set();
for (let c = 0x20; c <= 0x7e; c++) chars.add(String.fromCodePoint(c));
for (const ch of " ©®°±·×–—‘’“”•…₨™←↑→↓−") chars.add(ch);

// Every non-ASCII character in the site's source text.
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === "fonts" ? [] : walk(p);
    return /\.(tsx?|json|md|css)$/.test(name) ? [p] : [];
  });
for (const file of walk(join(ROOT, "src"))) {
  for (const ch of readFileSync(file, "utf8")) {
    const c = ch.codePointAt(0);
    // Skip control characters, emoji and other symbols the fonts don't have anyway.
    if (c >= 0xa0 && c < 0x2700) chars.add(ch);
  }
}
const text = [...chars].sort().join("");

// Skip the work when nothing changed (inputs are the source fonts, the character set and the settings).
const STAMP = join(OUT, ".stamp");
const hash = (buf) => createHash("sha1").update(buf).digest("hex");
const stamp = hash(JSON.stringify({ text, fonts: FONTS.map((f) => ({ ...f, source: hash(readFileSync(join(SRC, f.from))) })) }));
if (existsSync(STAMP) && readFileSync(STAMP, "utf8") === stamp && FONTS.every((f) => existsSync(join(OUT, f.to)))) {
  console.log("fonts: up to date");
  process.exit(0);
}

for (const f of FONTS) {
  const src = readFileSync(join(SRC, f.from));
  const out = await subsetFont(src, text, { targetFormat: "woff2", ...(f.axes ? { variationAxes: f.axes } : {}) });
  writeFileSync(join(OUT, f.to), out);
  console.log(`fonts: ${f.to}  ${(src.length / 1024).toFixed(1)} KB -> ${(out.length / 1024).toFixed(1)} KB`);
}
writeFileSync(STAMP, stamp);
console.log(`fonts: ${chars.size} characters kept`);
