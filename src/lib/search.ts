import type { Product } from "@/data/products";

/**
 * Product search, used by the header search and the shop page (?q=).
 * Plain functions with no React or browser code, so they can be tested (tests/search.test.ts).
 *
 * With a small catalogue a simple, forgiving search on the visitor's phone is enough:
 * - every word of the search must match a word of the product (its start, so "verd" finds "Verdant");
 * - small typos in a watch's name or colour are forgiven ("noor" finds "Noir", "verdent" finds "Verdant");
 * - common Roman Urdu words are understood ("ghari" = watch, "larkiyon ki" = women's, "jora" = couple).
 */

/** Roman Urdu (and other everyday) words, and the word to search for instead. Spellings vary, so list them all. */
const synonyms: Record<string, string> = {
  // watch
  ghari: "watch", gharri: "watch", garri: "watch", ghadi: "watch", gadi: "watch", gari: "watch", watches: "watch",
  // men
  mard: "men", mardon: "men", mardana: "men", larka: "men", larke: "men", larkon: "men", gents: "men", man: "men", mens: "men", male: "men", boys: "men", boy: "men",
  // women
  aurat: "women", aurton: "women", larki: "women", larkiyon: "women", larkion: "women", ladies: "women", lady: "women", woman: "women", womens: "women", female: "women", girls: "women", girl: "women", zanana: "women",
  // couple
  jora: "couple", joda: "couple", jori: "couple", jodi: "couple", pair: "couple", pairs: "couple", couples: "couple", set: "couple", sets: "couple",
  // colours
  sona: "gold", sunehri: "gold", sunehra: "gold", golden: "gold",
  chandi: "silver", chaandi: "silver", silvery: "silver",
  kala: "black", kaali: "black", kali: "black",
  safaid: "white", safed: "white", sufaid: "white",
  neela: "blue", nila: "blue",
  hara: "green", sabz: "green",
  laal: "red", lal: "red",
  // water resistant
  waterproof: "water", waterpack: "water", pani: "water", paani: "water", splash: "water", splashproof: "water", resistant: "water",
};

/** Words that don't narrow a search ("for", "ki", "wali"...). */
const ignored = new Set(["a", "an", "the", "for", "and", "with", "in", "of", "ki", "ka", "ke", "wali", "wala", "waly", "wale", "liye", "lie", "lye", "k", "s"]);

const words = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9]+/).filter(Boolean);

/** The search words, with Roman Urdu translated and filler words dropped. */
export function searchTerms(query: string) {
  return parse(query).map((t) => t.word);
}

/** Search words; a translated word ("ghari" → "watch") is already spelt right, so it must match exactly. */
function parse(query: string) {
  return words(query)
    .filter((w) => !ignored.has(w))
    .map((w) => (synonyms[w] ? { word: synonyms[w], exact: true } : { word: w, exact: false }));
}

/** Typo distance between two words (letters added, removed, changed or swapped), stopping early above `max`. */
function distance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v);
      best = Math.min(best, v);
    }
    if (best > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

/** How many typos a word of this length may have. Short words must be exact (or the start of a word). */
const allowedTypos = (term: string) => (term.length >= 7 ? 2 : term.length >= 4 ? 1 : 0);

/** How well one search word matches a product's words: 0 = exact or start of a word, higher = more typos, null = no match. */
function termScore(term: string, productWords: string[], typos: boolean) {
  let best: number | null = null;
  const max = typos ? allowedTypos(term) : 0;
  for (const w of productWords) {
    if (w.startsWith(term)) return 0;
    if (!max) continue;
    // compare with the whole word and with its start, so "chronograf" still finds "chronograph"
    const d = Math.min(distance(term, w, max), w.length > term.length ? distance(term, w.slice(0, term.length), max) : max + 1);
    if (d <= max && (best === null || d < best)) best = d;
  }
  return best;
}

type Words = { name: string[]; tags: string[]; text: string[] };
const productWords = new WeakMap<Product, Words>();
function wordsOf(p: Product) {
  let w = productWords.get(p);
  if (!w) {
    w = {
      name: words(p.name),
      // "watch" so that "ghari" (or "watch") finds every watch
      tags: words(`${p.colour} ${p.category} ${p.category === "couple" ? "pair" : ""} watch ${p.waterResistant ? "water" : ""}`),
      // the longer texts only match whole words or their start: typos there find too much ("jora" → "couple" → "double")
      text: words(`${p.short} ${p.description} ${p.specs.map((s) => s.value).join(" ")}`),
    };
    productWords.set(p, w);
  }
  return w;
}

/**
 * Products matching the search, best first: matches in the name before matches elsewhere,
 * exact matches before ones with typos. An empty search matches nothing.
 */
export function searchProducts(items: readonly Product[], query: string): Product[] {
  const terms = parse(query);
  if (!terms.length) return [];
  const scored: { p: Product; score: number; i: number }[] = [];
  items.forEach((p, i) => {
    const w = wordsOf(p);
    let score = 0;
    for (const { word, exact } of terms) {
      // the best of: in the name, in the colour/category, in the description (a little lower)
      const options = [termScore(word, w.name, !exact), termScore(word, w.tags, !exact), termScore(word, w.text, false)]
        .map((s, k) => (s === null ? null : s + k * 0.25))
        .filter((s): s is number => s !== null);
      if (!options.length) return; // every word must match
      score += Math.min(...options);
    }
    scored.push({ p, score, i });
  });
  return scored.sort((a, b) => a.score - b.score || a.i - b.i).map((s) => s.p);
}

/** True if the search words can be read at all (not just "ki" or punctuation). */
export const hasSearchTerms = (query: string) => searchTerms(query).length > 0;
