// Writes the Everon mark SVGs to public/brand and the favicon to src/app/icon.svg.
//   node scripts/generate-brand.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BRAND = join(ROOT, "public", "brand");
mkdirSync(BRAND, { recursive: true });

export const PATHS = {
  top: "M 356 20 L 214 23 C 190 24 176 32 164 46 L 96 140 L 150 140 L 196 70 C 200 63 206 60 216 60 L 312 57 Z",
  bottom: "M 112 152 L 330 148 L 290 194 L 122 196 C 104 196 98 182 104 168 Z",
  swoosh:
    "M 132 74 C 86 84 34 118 24 152 C 16 180 50 190 104 176 C 196 154 300 118 416 106 C 344 88 266 86 208 100 C 160 112 118 134 94 152 C 76 164 62 160 68 138 C 76 110 102 86 132 74 Z",
  split: "M 0 0 L 132 74 C 96 90 52 124 46 152 C 42 172 72 174 112 162 C 188 132 286 94 416 106 L 430 0 Z",
};
const VIEWBOX = "16 14 404 186";

const defs = (p = "ev") => `
<linearGradient id="${p}Blue" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#4F93FF"/><stop offset=".5" stop-color="#1F5BFF"/><stop offset="1" stop-color="#0A33C4"/></linearGradient>
<linearGradient id="${p}Orbit" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0A33C4"/><stop offset=".4" stop-color="#1A50F0"/><stop offset="1" stop-color="#4F93FF"/></linearGradient>
<linearGradient id="${p}Chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#C9CED6"/><stop offset=".62" stop-color="#9AA1AC"/><stop offset="1" stop-color="#E9ECF0"/></linearGradient>
<linearGradient id="${p}ChromeH" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#8F96A1"/><stop offset=".3" stop-color="#F5F7F9"/><stop offset=".58" stop-color="#AEB4BE"/><stop offset="1" stop-color="#F0F2F5"/></linearGradient>
<clipPath id="${p}Split"><path d="${PATHS.split}"/></clipPath>`;

const colourBody = (p = "ev") =>
  `<path d="${PATHS.top}" fill="url(#${p}Blue)"/>` +
  `<path d="${PATHS.bottom}" fill="url(#${p}ChromeH)"/>` +
  `<path d="${PATHS.swoosh}" fill="url(#${p}Chrome)"/>` +
  `<path d="${PATHS.swoosh}" fill="url(#${p}Orbit)" clip-path="url(#${p}Split)"/>`;

const monoBody = `<path d="${PATHS.top}"/><path d="${PATHS.bottom}"/><path d="${PATHS.swoosh}"/>`;

const svg = (vb, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${inner}</svg>\n`;

writeFileSync(join(BRAND, "everon-mark.svg"), svg(VIEWBOX, `<defs>${defs()}</defs>${colourBody()}`));
writeFileSync(join(BRAND, "everon-mark-black.svg"), svg(VIEWBOX, `<g fill="#12151A">${monoBody}</g>`));
writeFileSync(join(BRAND, "everon-mark-white.svg"), svg(VIEWBOX, `<g fill="#FFFFFF">${monoBody}</g>`));

// Favicon: mark on a deep-navy rounded square.
const icon = svg(
  "0 0 512 512",
  `<defs>${defs()}<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16203D"/><stop offset="1" stop-color="#0B1124"/></linearGradient></defs>` +
    `<rect width="512" height="512" rx="112" fill="url(#bg)"/>` +
    `<g transform="translate(21 140) scale(1.08)">${colourBody()}</g>`,
);
writeFileSync(join(ROOT, "src", "app", "icon.svg"), icon);
writeFileSync(join(BRAND, "everon-app-icon.svg"), icon);

console.log("Brand files written.");
