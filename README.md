# Everon: online store (everonpk.com)

Storefront for Everon, a Pakistani watch and lifestyle label. Customers browse, add to cart and check out;
the order is confirmed on the site and saved to the store's database (Cash on Delivery or Easypaisa);
ordering on WhatsApp is still offered as an option. The site is static files plus a small Cloudflare Worker for orders and the
admin panel at `/admin/`.

> **New here?** Read [HANDOFF.md](HANDOFF.md) first: current state, decisions, orders, analytics and what is left.

Built with Next.js 16 (App Router, static export), React 19, Tailwind CSS 4 and TypeScript.
Motion by GSAP (scroll effects), Motion/Framer Motion (UI transitions) and Lenis (smooth scrolling).

> **Before launch:** work through [LAUNCH-CHECKLIST.md](LAUNCH-CHECKLIST.md) and run `npm run launch-check`.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # writes the finished site to /out
npm start          # preview /out locally (uses `npx serve`)
npm run launch-check  # lists placeholders still to replace; fails while launch blockers remain
npm test           # checks the cart, checkout, catalogue and settings (about a second)
npm run typecheck  # TypeScript check
npm run lint       # ESLint
```

Run `npm test`, `npm run typecheck` and `npm run lint` before every deploy. `npm test` also checks the
catalogue: every product has its photos, prices are sensible, a "sale" badge comes with a compare-at price,
and the home page picks (`showcase`) point at real watches. A typo in `src/data/products.ts` shows up there
with a plain message. The tests use Node's built-in test runner (no extra packages); `scripts/test-hooks.mjs`
lets them load the site's TypeScript files directly.

## Where to change things

| What | File |
| --- | --- |
| WhatsApp number, email, support hours, delivery fee, free-delivery threshold, social links, payment methods | `src/config/site.ts` |
| Google Analytics, Meta Pixel, Search Console / Bing verification | `src/config/site.ts` → `analytics`, `verification` |
| Products (names, prices, sale prices, specs, stock, badges) | `src/data/products.ts` |
| FAQ answers | `src/data/faq.ts` |
| Delivery / privacy / terms pages | `src/app/policies/[slug]/page.tsx` |
| About page story | `src/app/about/page.tsx` |
| Brand colours and fonts | `src/app/globals.css` (`@theme`) and `src/app/layout.tsx` |
| Logo mark (SVG) | `scripts/generate-brand.mjs` → `npm run generate:brand` |

Everything marked `TODO` in those files is a placeholder to replace before launch.

### Product photos

Photos go in `assets/images/products/`, named `<product-slug>-1.jpg`, `<product-slug>-2.jpg` and so on
(JPG, PNG or WebP; at least 1280 px on the short side). The first one is the main picture: product cards blend
a white-background studio shot into their grey panel and show any other photo (a watch on a cushion, say) as a
rounded picture; the build works out which is which. The second one shows when a card is hovered. Then list
them in that product's `images` in `src/data/products.ts`.

`npm run build` turns each photo into small AVIF and WebP files at six widths in `public/img/` (only new or
changed photos are processed), so phones download a picture the size of their screen. You never edit
`public/img/` or `src/data/image-manifest.json` by hand. To do this step on its own: `npm run images`.

The products currently use the 9 Dec 2026 studio photos in `assets/images/products/test`. Almost all of them
show other brands' logos, so `npm run launch-check` blocks launch until that folder is replaced with photos of the
real Everon stock.

### Fonts

Inter (body text), Montserrat (headings) and Instrument Serif Italic (accent words) are self-hosted. The full
files are in `assets/fonts/`. Before each build, `scripts/subset-fonts.mjs` cuts them down to the characters
the site uses and writes `src/app/fonts/`, which roughly halves the font download. New characters in `src/`
(an accented product name, for example) are picked up automatically.

## Animation

| What | Where | Library |
| --- | --- | --- |
| Page transitions, product photo morphing from grid to product page | `src/app/template.tsx`, `Morph` in `src/components/ProductCard.tsx`, CSS in `globals.css` | React `<ViewTransition>` (built into React 19.3) |
| Scroll reveals and parallax anywhere on the site | `data-reveal` / `data-parallax` attributes, handled by `src/components/motion/ScrollEffects.tsx` | GSAP + ScrollTrigger |
| Homepage hero, ticker, brand story, ordering steps | `src/components/home/*` | GSAP |
| Cart drawer, mobile menu, search, quick add, gallery, shop filtering | the components themselves | Motion (Framer Motion) |
| Smooth scrolling (mouse and trackpad only) | `src/components/motion/SmoothScroll.tsx` | Lenis |
| Hero entrance, headline word reveals | CSS classes `intro`, `intro-up` in `globals.css` | none (CSS, runs before JavaScript loads) |

All content is visible without JavaScript. GSAP loads after the page is interactive, and every effect switches off when the visitor's device asks for reduced motion.

## Deploying

`npm run build` produces `/out`. Upload the contents of `/out` to any web host (cPanel/Hostinger
`public_html`, Netlify, Cloudflare Pages, GitHub Pages), or import the repo on Vercel.
Security and caching headers are included for each: `vercel.json`, `public/_headers` (Netlify/Cloudflare)
and `public/.htaccess` (Apache/LiteSpeed). They include a Content-Security-Policy that lets the browser load
only the site's own files plus Google Analytics and the Meta Pixel. **Adding another outside service** (a chat
widget, an embedded map, a review widget…) means adding its address to the policy in all three files, or the
browser will block it; `npm test` checks that the three stay the same.

`postbuild` runs `scripts/fix-export-segments.mjs`, which works around a Next.js 16.4 bug where
prefetch files are written to the wrong path when building on Windows. It does nothing on macOS or Linux.

## How ordering works

1. Cart is stored in the visitor's browser (`src/lib/cart.ts`). The rules (adding, limits, delivery charge,
   totals) are plain functions in `src/lib/cart-lines.ts`; prices always come from the catalogue, never from
   what the browser saved.
2. Checkout (`src/app/checkout/CheckoutForm.tsx`) validates name, Pakistani mobile number, city and address
   (the rules and the WhatsApp message are in `src/lib/order.ts`).
3. On submit it opens `wa.me/<number>` with the full order (items, totals, address, payment method, order reference).
4. The team confirms the order in WhatsApp. **Check the total against the price list when confirming**:
   there is no server, so the message is written in the visitor's browser, and someone who tampers with the
   page could change it.

Product pages also have "Order on WhatsApp" and "Ask about this watch" links, and a floating WhatsApp button appears on every page.
