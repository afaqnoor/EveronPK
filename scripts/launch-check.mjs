// Pre-launch check: lists every placeholder still in the site.
//   npm run launch-check
// Exits with an error while launch blockers remain (e.g. the dummy WhatsApp number),
// so it can also be run in CI before deploying. See LAUNCH-CHECKLIST.md.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const read = (p) => readFileSync(join(root, p), "utf8");
const blockers = [];
const warnings = [];

const site = read("src/config/site.ts");
const field = (name) => site.match(new RegExp(`${name}:\\s*"([^"]*)"`))?.[1] ?? "";

if (/^920+$/.test(field("whatsapp"))) blockers.push("WhatsApp number is still the dummy 920000000000 (src/config/site.ts → whatsapp). Every WhatsApp button and the checkout depend on it.");
if (/X{2,}/i.test(field("whatsappDisplay"))) blockers.push('Displayed WhatsApp number is still "+92 3XX XXXXXXX" (src/config/site.ts → whatsappDisplay).');
const catalogue = read("src/data/products.ts");
if (catalogue.includes("SAMPLE DATA")) blockers.push("Products are still the test catalogue (src/data/products.ts). Replace them with the real watches, prices and stock.");
// one "// <folder> · PRICE MISSING" comment per watch whose price is a placeholder
const missingPrices = (catalogue.match(/\/\/ \S+ · PRICE MISSING/g) ?? []).length;
if (missingPrices) blockers.push(`${missingPrices} watches still have a placeholder price (marked PRICE MISSING in src/data/products.ts; the list is in "Missing Prices.txt").`);
const testDir = join(root, "assets/images/products/test");
const testPhotos = existsSync(testDir) ? readdirSync(testDir).length : 0;
if (testPhotos) blockers.push(`${testPhotos} test photos are still in assets/images/products/test. Most show other brands' names and logos (Hublot, Rolex and others), so they must not go live. Delete the folder once the real photos are in.`);

const drawn = readdirSync(join(root, "assets/images/products")).filter((f) => f.endsWith(".svg"));
if (drawn.length) blockers.push(`${drawn.length} product images are drawn placeholders (assets/images/products/*.svg). Swap in real photos, then run \`npm run images\`.`);
// Optional (LAUNCH-CHECKLIST.md section C): reported, never blocking. Search Console is verified by DNS, so it has no check here.
if (!field("ga4")) warnings.push("Google Analytics 4 ID not set (src/config/site.ts → analytics.ga4). Visitor stats start only once it's added.");
if (!field("metaPixel")) warnings.push("Meta Pixel ID not set (src/config/site.ts → analytics.metaPixel). Add it before running Facebook/Instagram ads.");

// every TODO left in the source
const todos = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(name)) {
      read(relative(root, p))
        .split("\n")
        .forEach((line, i) => line.includes("TODO") && todos.push(`${relative(root, p).replace(/\\/g, "/")}:${i + 1}  ${line.trim().replace(/^\/\/\s*|^\{?\/\*\s*|\s*\*\/\}?$/g, "")}`));
    }
  }
};
walk(join(root, "src"));

const print = (title, list, mark) => {
  if (!list.length) return;
  console.log(`\n${title}`);
  list.forEach((l) => console.log(`  ${mark} ${l}`));
};
console.log("Everon launch check");
print("Must fix before launch:", blockers, "✗");
print("Optional (can be added after launch):", warnings, "!");
print("TODO notes in the code:", todos, "·");
console.log(blockers.length ? `\n${blockers.length} launch blocker(s) left.` : "\nNo launch blockers. 🎉");
process.exit(blockers.length ? 1 : 0);
