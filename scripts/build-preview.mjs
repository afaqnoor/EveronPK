// Builds a hidden TEST copy of the site for a temporary address (not the live store).
//   npm run build:preview                      → https://everonpk.afaqnoor-dev.workers.dev
//   npm run build:preview -- https://other.address
//   npm run deploy:preview                     → build, then upload with Wrangler (see wrangler.jsonc)
//
// The address is built into links, share previews, the sitemap and llms.txt. Search engines are told
// to stay out three ways: a noindex tag on every page, "Disallow: /" in robots.txt, and an
// X-Robots-Tag header (added to out/_headers below) that also covers images.
// For the real store, run the normal `npm run build` instead: it builds for https://everonpk.com.
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const url = (process.argv[2] ?? "https://everonpk.afaqnoor-dev.workers.dev").replace(/\/+$/, "");
if (!/^https:\/\/[a-z0-9.-]+$/i.test(url)) throw new Error(`Not a valid https address: ${url}`);

console.log(`Building a hidden test copy for ${url}\n`);
execSync("npm run build", { stdio: "inherit", env: { ...process.env, NEXT_PUBLIC_PREVIEW_URL: url } });

const headers = join(process.cwd(), "out", "_headers");
const rules = readFileSync(headers, "utf8");
if (!/^\/\*\r?\n/m.test(rules)) throw new Error("out/_headers has no /* block to add X-Robots-Tag to");
writeFileSync(headers, rules.replace(/^\/\*(\r?\n)/m, "/*$1  X-Robots-Tag: noindex, nofollow$1"));
console.log(`\nTest copy ready in /out for ${url} (hidden from search engines).`);
