// Renders the sample Everon watch images as SVG into assets/images/products (sources for scripts/build-images.mjs).
//   node scripts/generate-product-images.mjs
// Output per product: <slug>-1.svg (full watch) and <slug>-2.svg (dial close-up).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { designs, sets } from "./watch-designs.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "assets", "images", "products");
mkdirSync(OUT, { recursive: true });

const r1 = (v) => Math.round(v * 10) / 10;
const rad = (deg) => ((deg - 90) * Math.PI) / 180; // 0deg = 12 o'clock
const polar = (r, deg) => [r1(r * Math.cos(rad(deg))), r1(r * Math.sin(rad(deg)))];

const METALS = {
  steel: ["#F4F6F8", "#C3C8D0", "#7F8691", "#E4E7EB"],
  gold: ["#FFF3C9", "#E5BC5E", "#A87A23", "#F6DC90"],
  rose: ["#FCE6DC", "#E3A891", "#AE6C58", "#F4CBBA"],
  black: ["#555A62", "#2A2D32", "#0E0F11", "#41454C"],
  gunmetal: ["#A3A9B1", "#646A73", "#363A40", "#8F959D"],
};

// The Everon mark (same geometry as /public/brand/everon-mark.svg), viewBox 0 0 430 210.
const MARK = [
  "M 356 20 L 214 23 C 190 24 176 32 164 46 L 96 140 L 150 140 L 196 70 C 200 63 206 60 216 60 L 312 57 Z",
  "M 112 152 L 330 148 L 290 194 L 122 196 C 104 196 98 182 104 168 Z",
  "M 132 74 C 86 84 34 118 24 152 C 16 180 50 190 104 176 C 196 154 300 118 416 106 C 344 88 266 86 208 100 C 160 112 118 134 94 152 C 76 164 62 160 68 138 C 76 110 102 86 132 74 Z",
];

function metalGrad(id, tone, vertical = false) {
  const [a, b, c, d] = METALS[tone];
  const dir = vertical ? 'x1="0" y1="0" x2="0" y2="1"' : 'x1="0" y1="0" x2="1" y2="1"';
  return `<linearGradient id="${id}" ${dir}><stop offset="0" stop-color="${a}"/><stop offset=".38" stop-color="${b}"/><stop offset=".7" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>`;
}
function bandGrad(id, tone) {
  const [a, b, c] = METALS[tone];
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c}"/><stop offset=".22" stop-color="${b}"/><stop offset=".5" stop-color="${a}"/><stop offset=".78" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
}

/** Builds one watch centred on (0,0). Returns { defs, body, caseR }. */
function watch(d, p) {
  const men = d.size === "m";
  const R = men ? 150 : 112; // case radius
  const SW = men ? 138 : 92; // strap width
  const bezelW = d.bezel === "diver" || d.bezel === "tachy" ? 22 : d.bezel === "stones" ? 16 : 9;
  const DR = R - bezelW - 4; // dial radius
  const defs = [];
  const g = [];

  defs.push(metalGrad(`${p}case`, d.caseTone));
  defs.push(bandGrad(`${p}band`, d.caseTone));
  defs.push(`<radialGradient id="${p}dial" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="${d.dial[0]}"/><stop offset="1" stop-color="${d.dial[1]}"/></radialGradient>`);
  defs.push(`<linearGradient id="${p}fadeY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".14" stop-color="#fff"/><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`);
  defs.push(`<mask id="${p}fade" maskUnits="userSpaceOnUse" x="-400" y="-330" width="800" height="660"><rect x="-400" y="-330" width="800" height="660" fill="url(#${p}fadeY)"/></mask>`);
  defs.push(`<linearGradient id="${p}glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity=".04"/><stop offset=".46" stop-color="#fff" stop-opacity="0"/></linearGradient>`);

  // ---------- strap ----------
  const top = -330, bot = 330;
  const caseTop = -R + 8, caseBot = R - 8;
  const strapParts = [];
  const s = d.strap;
  const half = SW / 2;
  const taper = (y) => half - (Math.abs(y) - R) * 0.04; // slight taper towards the ends
  const strapPath = (y0, y1) => {
    const w0 = Math.min(half, taper(y0)), w1 = Math.min(half, taper(y1));
    return `M ${r1(-w0)} ${y0} L ${r1(w0)} ${y0} L ${r1(w1)} ${y1} L ${r1(-w1)} ${y1} Z`;
  };
  if (s.type === "leather" || s.type === "rubber") {
    defs.push(`<linearGradient id="${p}strap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${s.color[1]}"/><stop offset=".25" stop-color="${s.color[0]}"/><stop offset=".75" stop-color="${s.color[0]}"/><stop offset="1" stop-color="${s.color[1]}"/></linearGradient>`);
    for (const [y0, y1] of [[top, caseTop], [caseBot, bot]]) {
      strapParts.push(`<path d="${strapPath(y0, y1)}" fill="url(#${p}strap)"/>`);
      if (s.type === "leather") {
        const inset = men ? 9 : 7;
        for (const sx of [-1, 1]) {
          const x0 = sx * (Math.min(half, taper(y0)) - inset), x1 = sx * (Math.min(half, taper(y1)) - inset);
          strapParts.push(`<line x1="${r1(x0)}" y1="${y0}" x2="${r1(x1)}" y2="${y1}" stroke="${s.stitch}" stroke-width="${men ? 2.2 : 1.8}" stroke-dasharray="7 6" stroke-linecap="round" opacity=".85"/>`);
        }
      } else {
        // rubber: moulded grooves + centre channel
        for (let y = y0 + 14; y < y1 - 6; y += 22) {
          const w = Math.min(half, taper(y)) - 12;
          strapParts.push(`<rect x="${r1(-w)}" y="${y}" width="${r1(2 * w)}" height="7" rx="3.5" fill="#000" opacity=".28"/>`);
        }
      }
    }
    if (s.type === "leather") {
      // keeper loops on the lower strap
      for (const y of [R + 70, R + 104]) {
        const w = Math.min(half, taper(y)) + 3;
        strapParts.push(`<rect x="${r1(-w)}" y="${y}" width="${r1(2 * w)}" height="16" rx="4" fill="url(#${p}strap)" stroke="#000" stroke-opacity=".25"/>`);
      }
    }
  } else if (s.type === "bracelet") {
    defs.push(bandGrad(`${p}link`, s.tone));
    defs.push(metalGrad(`${p}linkC`, s.tone, true));
    const linkH = men ? 30 : 24;
    for (const [y0, y1, dir] of [[caseTop, top, -1], [caseBot, bot, 1]]) {
      for (let y = y0; dir < 0 ? y > y1 : y < y1; y += dir * linkH) {
        const yy = dir < 0 ? y - linkH : y;
        const w = Math.min(half, taper(yy + linkH / 2));
        const cw = w * 0.42;
        strapParts.push(`<rect x="${r1(-w)}" y="${r1(yy)}" width="${r1(2 * w)}" height="${linkH - 2}" rx="5" fill="url(#${p}link)"/>`);
        strapParts.push(`<rect x="${r1(-cw)}" y="${r1(yy + 1)}" width="${r1(2 * cw)}" height="${linkH - 4}" rx="4" fill="url(#${p}linkC)" stroke="#000" stroke-opacity=".18"/>`);
      }
    }
  } else if (s.type === "mesh") {
    defs.push(bandGrad(`${p}mesh`, s.tone));
    defs.push(`<pattern id="${p}weave" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="none"/><line x1="0" y1="0" x2="0" y2="5" stroke="#000" stroke-opacity=".22" stroke-width="1.4"/></pattern>`);
    for (const [y0, y1] of [[top, caseTop], [caseBot, bot]]) {
      strapParts.push(`<path d="${strapPath(y0, y1)}" fill="url(#${p}mesh)"/>`);
      strapParts.push(`<path d="${strapPath(y0, y1)}" fill="url(#${p}weave)"/>`);
    }
  }
  g.push(`<g mask="url(#${p}fade)">${strapParts.join("")}</g>`);

  // ---------- lugs, crown, case ----------
  const lugW = SW + (men ? 18 : 14);
  g.push(`<rect x="${r1(-lugW / 2)}" y="${r1(-R - 26)}" width="${r1(lugW)}" height="${r1(2 * R + 52)}" rx="${men ? 18 : 14}" fill="url(#${p}case)"/>`);
  const crownW = men ? 24 : 18, crownH = men ? 34 : 24;
  g.push(`<rect x="${R - 6}" y="${r1(-crownH / 2)}" width="${crownW}" height="${crownH}" rx="5" fill="url(#${p}band)"/>`);
  for (let i = 1; i < 6; i++) {
    g.push(`<line x1="${r1(R - 6 + (crownW * i) / 6)}" y1="${r1(-crownH / 2 + 3)}" x2="${r1(R - 6 + (crownW * i) / 6)}" y2="${r1(crownH / 2 - 3)}" stroke="#000" stroke-opacity=".25" stroke-width="1.2"/>`);
  }
  if (d.chrono) {
    for (const deg of [55, 125]) {
      const [x, y] = polar(R + 4, deg);
      g.push(`<rect x="-9" y="-9" width="24" height="18" rx="4" fill="url(#${p}band)" transform="translate(${x} ${y}) rotate(${deg - 90})"/>`);
    }
  }
  g.push(`<circle r="${R}" fill="url(#${p}case)"/>`);
  g.push(`<circle r="${R - 3}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>`);

  // ---------- bezel ----------
  if (d.bezel === "diver" || d.bezel === "tachy") {
    const outer = R - 6, inner = R - 6 - bezelW;
    g.push(`<circle r="${r1((outer + inner) / 2)}" fill="none" stroke="${d.bezel === "diver" ? "#15171B" : "#1A1D22"}" stroke-width="${bezelW}"/>`);
    for (let i = 0; i < 60; i++) {
      const deg = i * 6;
      const long = i % 5 === 0;
      const [x1, y1] = polar(outer - 2, deg);
      const [x2, y2] = polar(outer - (long ? 9 : 5), deg);
      g.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#E9ECF0" stroke-width="${long ? 2 : 1}" opacity=".9"/>`);
    }
    if (d.bezel === "diver") {
      const [tx, ty] = polar(outer - 9, 0);
      g.push(`<path d="M ${tx - 7} ${ty - 7} L ${tx + 7} ${ty - 7} L ${tx} ${ty + 5} Z" fill="${d.accent}"/>`);
      for (const n of [10, 20, 30, 40, 50]) {
        const [x, y] = polar(inner + 7, n * 6);
        g.push(`<text x="${x}" y="${y}" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="9" fill="#E9ECF0" text-anchor="middle" dominant-baseline="central">${n}</text>`);
      }
    }
  } else if (d.bezel === "stones") {
    const rr = R - 6 - bezelW / 2;
    g.push(`<circle r="${rr}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="${bezelW}"/>`);
    defs.push(`<radialGradient id="${p}stone" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#E8EEF6"/><stop offset="1" stop-color="#AFC0D6"/></radialGradient>`);
    const n = 32;
    for (let i = 0; i < n; i++) {
      const [x, y] = polar(rr, (360 / n) * i);
      g.push(`<circle cx="${x}" cy="${y}" r="${r1(bezelW / 2 - 1.5)}" fill="url(#${p}stone)"/>`);
    }
  } else {
    g.push(`<circle r="${R - 6 - bezelW / 2}" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="${bezelW}"/>`);
  }

  // ---------- dial ----------
  g.push(`<circle r="${DR + 3}" fill="#000" opacity=".35"/>`);
  g.push(`<circle r="${DR}" fill="url(#${p}dial)"/>`);
  const rays = [];
  for (let i = 0; i < 180; i += 2) {
    const [x, y] = polar(DR, i);
    rays.push(`M ${-x} ${-y} L ${x} ${y}`);
  }
  g.push(`<path d="${rays.join(" ")}" stroke="#fff" stroke-opacity=".045" stroke-width="1.6"/>`);

  // minute track
  for (let i = 0; i < 60; i++) {
    if (i % 5 === 0 && d.indices !== "dot") continue;
    const [x1, y1] = polar(DR - 5, i * 6);
    const [x2, y2] = polar(DR - 10, i * 6);
    g.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${d.ink}" stroke-width="1.1" opacity=".6"/>`);
  }

  // hour indices
  const romans = { 0: "XII", 3: "III", 6: "VI", 9: "IX" };
  const arabic = { 0: "12", 3: "3", 6: "6", 9: "9" };
  const skip = new Set(d.chrono ? [3, 6, 9] : d.date ? [3] : []);
  const idxLen = men ? 26 : 18;
  for (let h = 0; h < 12; h++) {
    if (skip.has(h)) continue;
    const deg = h * 30;
    const label = d.indices === "roman" ? romans[h] : d.indices === "arabic" ? arabic[h] : null;
    if (label) {
      const [x, y] = polar(DR - (men ? 32 : 24), deg);
      const fam = d.indices === "roman" ? "Georgia, 'Times New Roman', serif" : "Arial, Helvetica, sans-serif";
      g.push(`<text x="${x}" y="${y}" font-family="${fam}" font-weight="700" font-size="${men ? 22 : 15}" fill="${d.ink}" text-anchor="middle" dominant-baseline="central">${label}</text>`);
      continue;
    }
    if (d.indices === "dot") {
      const [x, y] = polar(DR - 16, deg);
      g.push(`<circle cx="${x}" cy="${y}" r="${h === 0 ? 5 : 3.6}" fill="${d.ink}"/>`);
      continue;
    }
    const w = h === 0 ? (men ? 6 : 4.5) : men ? 5.5 : 4;
    const offs = h === 0 ? [-w * 0.9, w * 0.9] : [0];
    for (const o of offs) {
      g.push(`<rect x="${r1(-w / 2 + o)}" y="${r1(-DR + 12)}" width="${w}" height="${idxLen}" rx="1.5" fill="${d.ink}" transform="rotate(${deg})"/>`);
      g.push(`<rect x="${r1(-w / 2 + o + 1.5)}" y="${r1(-DR + 15)}" width="${r1(w - 3)}" height="${idxLen - 6}" rx="1" fill="#000" opacity=".18" transform="rotate(${deg})"/>`);
    }
  }

  // chronograph sub-dials
  if (d.chrono) {
    for (const deg of [90, 180, 270]) {
      const [cx, cy] = polar(DR * 0.47, deg);
      const sr = DR * 0.2;
      g.push(`<circle cx="${cx}" cy="${cy}" r="${r1(sr)}" fill="#000" opacity=".28"/>`);
      g.push(`<circle cx="${cx}" cy="${cy}" r="${r1(sr)}" fill="none" stroke="${d.ink}" stroke-opacity=".55" stroke-width="1"/>`);
      for (let i = 0; i < 12; i++) {
        const [x1, y1] = polar(sr - 2, i * 30), [x2, y2] = polar(sr - 6, i * 30);
        g.push(`<line x1="${r1(cx + x1)}" y1="${r1(cy + y1)}" x2="${r1(cx + x2)}" y2="${r1(cy + y2)}" stroke="${d.ink}" stroke-width="1" opacity=".7"/>`);
      }
      const [hx, hy] = polar(sr - 5, deg * 1.7 + 20);
      g.push(`<line x1="${cx}" y1="${cy}" x2="${r1(cx + hx)}" y2="${r1(cy + hy)}" stroke="${deg === 180 ? d.accent : d.ink}" stroke-width="2" stroke-linecap="round"/>`);
      g.push(`<circle cx="${cx}" cy="${cy}" r="2.5" fill="${d.ink}"/>`);
    }
  }

  // date window
  if (d.date) {
    const x = DR * 0.62;
    g.push(`<rect x="${r1(x - 13)}" y="-10" width="26" height="20" rx="2" fill="#FFFFFF" stroke="${d.ink}" stroke-opacity=".5"/>`);
    g.push(`<text x="${r1(x)}" y="1" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="12" fill="#1B1D21" text-anchor="middle" dominant-baseline="central">24</text>`);
  }

  // brand: mark + EVERON + model
  const markW = DR * 0.34;
  const ms = markW / 430;
  const numerals = d.indices === "roman" || d.indices === "arabic";
  const my = -DR * (d.chrono || numerals ? 0.36 : 0.47);
  g.push(`<g transform="translate(${r1(-markW / 2)} ${r1(my - 210 * ms)}) scale(${r1(ms * 1000) / 1000})" fill="${d.accent === d.ink ? d.ink : d.accent}"><path d="${MARK[0]}"/><path d="${MARK[1]}" fill="${d.ink}"/><path d="${MARK[2]}" fill="${d.ink}"/></g>`);
  g.push(`<text x="0" y="${r1(my + DR * 0.09)}" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${r1(DR * 0.1)}" letter-spacing="${men ? 3 : 2}" fill="${d.ink}" text-anchor="middle">EVERON</text>`);
  if (!d.chrono) {
    g.push(`<text x="0" y="${r1(DR * 0.42)}" font-family="Arial, Helvetica, sans-serif" font-weight="600" font-size="${r1(DR * 0.058)}" letter-spacing="2" fill="${d.ink}" opacity=".75" text-anchor="middle">${d.model}</text>`);
  }

  // hands (10:09:35), with soft shadows
  const L = DR;
  const hand = (len, w, tail) => `M ${-w} ${tail} L ${r1(-w * 1.05)} ${r1(-len * 0.82)} L 0 ${-len} L ${r1(w * 1.05)} ${r1(-len * 0.82)} L ${w} ${tail} Z`;
  const hourD = hand(L * 0.55, men ? 5.5 : 4, 14);
  const minD = hand(L * 0.84, men ? 4 : 3, 16);
  const handColor = d.ink;
  const shadow = (dd, deg) => `<path d="${dd}" fill="#000" opacity=".28" transform="translate(4 6) rotate(${deg})"/>`;
  g.push(shadow(hourD, 304.5), shadow(minD, 57));
  g.push(`<path d="${hourD}" fill="${handColor}" transform="rotate(304.5)"/>`);
  g.push(`<path d="${minD}" fill="${handColor}" transform="rotate(57)"/>`);
  g.push(`<path d="M -1 ${r1(L * 0.22)} L -1 ${r1(-L * 0.88)} L 1 ${r1(-L * 0.88)} L 1 ${r1(L * 0.22)} Z" fill="#000" opacity=".25" transform="translate(4 6) rotate(213)"/>`);
  g.push(`<g transform="rotate(213)"><rect x="-1.1" y="${r1(-L * 0.88)}" width="2.2" height="${r1(L * 1.1)}" fill="${d.accent}"/><circle cy="${r1(L * 0.16)}" r="${men ? 5 : 3.6}" fill="${d.accent}"/></g>`);
  g.push(`<circle r="${men ? 7 : 5}" fill="${d.accent}"/><circle r="${men ? 2.6 : 2}" fill="#fff" opacity=".8"/>`);

  // glass reflection
  g.push(`<circle r="${DR}" fill="url(#${p}glass)"/>`);

  return { defs: defs.join(""), body: g.join(""), R };
}

function svgDoc(defs, body, viewBox) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="1000" height="1000">` +
    `<defs><filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#0B1530" flood-opacity=".28"/></filter>${defs}</defs>` +
    body + `</svg>`;
}

let count = 0;
const write = (name, s) => { writeFileSync(join(OUT, name), s); count++; };

for (const [slug, d] of Object.entries(designs)) {
  const w = watch(d, "w");
  // 1: full watch, centred in a 700x700 frame
  write(`${slug}-1.svg`, svgDoc(w.defs, `<g transform="translate(350 350)" filter="url(#shadow)">${w.body}</g>`, "0 0 700 700"));
  // 2: dial close-up
  const pad = 26;
  const s = w.R + pad;
  write(`${slug}-2.svg`, svgDoc(w.defs, `<g filter="url(#shadow)">${w.body}</g>`, `${-s} ${-s} ${2 * s} ${2 * s}`));
}

for (const [slug, [a, b]] of Object.entries(sets)) {
  const A = watch(designs[a], "a");
  const B = watch(designs[b], "b");
  const body =
    `<g transform="translate(250 360) scale(.78)" filter="url(#shadow)">${A.body}</g>` +
    `<g transform="translate(470 380) scale(.82)" filter="url(#shadow)">${B.body}</g>`;
  write(`${slug}-1.svg`, svgDoc(A.defs + B.defs, body, "0 0 700 700"));
  const body2 =
    `<g transform="translate(200 350) scale(.95)" filter="url(#shadow)">${A.body}</g>` +
    `<g transform="translate(505 350) scale(1.05)" filter="url(#shadow)">${B.body}</g>`;
  write(`${slug}-2.svg`, svgDoc(A.defs + B.defs, body2, "0 0 700 700"));
}

console.log(`Wrote ${count} images to ${OUT}`);
