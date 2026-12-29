// Runs automatically after `npm run build` (see "postbuild" in package.json).
//
// Every page is complete, pre-rendered HTML, so the app's JavaScript (React, which makes the cart,
// menus and buttons work) is not needed to *show* the page. By default Next.js starts downloading
// it straight away, where it competes with the fonts and the main product photo, and on a phone
// it is downloaded and run before the first paint.
//
// This moves those script tags into a tiny loader that starts them the moment the page has first
// been painted (or on the visitor's first tap or key press, or after 2.5 s at the latest).
// Result: the page appears sooner, especially on slow mobile connections; the buttons come alive
// a fraction of a second later. Links work either way, because they are ordinary links.
//
// To switch it off, set DEFER_HYDRATION=0 when building:  DEFER_HYDRATION=0 npm run build
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "out");
// Pages whose main content is drawn by JavaScript (they read the cart or wishlist saved in the browser), so
// holding the scripts back would only delay what the visitor came to see. They load normally.
const SKIP = new Set(["cart", "checkout", "wishlist", "admin"].map((p) => join(OUT, p, "index.html")));
if (!existsSync(OUT) || process.env.DEFER_HYDRATION === "0") {
  console.log("defer-hydration: skipped");
  process.exit(0);
}

const SCRIPT = /<script src="(\/_next\/static\/chunks\/[^"]+\.js)" async=""><\/script>/g;
const PRELOAD = /<link rel="preload" as="script"[^>]*href="\/_next\/static\/chunks\/[^"]+\.js"[^>]*\/>/g;

const loader = (srcs) =>
  "<script>(function(){var s=" +
  JSON.stringify(srcs) +
  ",d=0,w=window,P=w.PerformanceObserver;" +
  "function go(){if(d)return;d=1;s.forEach(function(u){var e=document.createElement('script');e.src=u;e.async=true;document.head.appendChild(e)})}" +
  "try{if(P&&P.supportedEntryTypes&&P.supportedEntryTypes.indexOf('paint')>-1){new P(function(l){if(l.getEntriesByName('first-contentful-paint').length)setTimeout(go,0)}).observe({type:'paint',buffered:true})}else{requestAnimationFrame(function(){setTimeout(go,0)})}}catch(e){go()}" +
  "setTimeout(go,2500);['pointerdown','keydown','touchstart'].forEach(function(t){w.addEventListener(t,go,{once:true,passive:true})})" +
  "})()</script>";

const html = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? html(p) : name.endsWith(".html") ? [p] : [];
  });

let pages = 0;
let untouched = 0;
for (const file of html(OUT)) {
  const src = readFileSync(file, "utf8");
  const srcs = [...src.matchAll(SCRIPT)].map((m) => m[1]);
  if (SKIP.has(file) || !srcs.length || !src.includes("</body>")) {
    untouched++;
    continue;
  }
  const out = src.replace(SCRIPT, "").replace(PRELOAD, "").replace("</body>", `${loader(srcs)}</body>`);
  writeFileSync(file, out);
  pages++;
}

console.log(`defer-hydration: ${pages} pages updated${untouched ? `, ${untouched} left as they are (cart, checkout, wishlist and pages without app scripts)` : ""}`);
if (!pages) console.warn("defer-hydration: no Next.js script tags found. The HTML format may have changed; pages load normally.");
