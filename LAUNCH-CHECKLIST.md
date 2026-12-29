# Everon launch checklist

Everything between today and a live **everonpk.com**, sorted by *when* it has to happen.

- **Launch** means the site is live on everonpk.com and you start sharing the link.
- **You**: the owner. **Dev**: done in the code.
- Status: ⬜ to do · ✅ done

Run `npm run launch-check` at any time. It lists every placeholder still in the code and fails while launch blockers remain.

> **One rule until launch:** don't post any product link (WhatsApp, Instagram, Facebook) while the drawings are still on the site. WhatsApp and Facebook save the link preview the first time a link is shared, and a wrong picture can stay attached to that link for days or weeks.

---

## A. Before launch: mandatory

### Information from you

| # | Item | Needs first | Where it goes | Status |
|---|------|-------------|---------------|--------|
| A1 | **WhatsApp Business number**: 0333 5885332 (changed 29 Dec 2026; was 0335 8879559). Checkout and every WhatsApp button send the order to it. | WhatsApp Business app installed on that number | `src/config/site.ts` → `whatsapp`, `whatsappDisplay` | ✅ |
| A2 | **Real product list**: name, price, sale price (if any), colour, short line, description, 3 highlights, specs (case size, movement, glass, water resistance, strap, what's in the box), in stock yes/no, which are *bestseller* / *new*. *Since 9 Dec 2026 the site shows 32 watches (14 men's, 11 women's, 7 couple sets) built from the studio photos in `Premium-Product-Studio/Male`, `Female` and `Couple`, with the prices from `Product Price.txt`. Their names are Everon names (the price list uses other brands' names, which can't be used to sell them; each product's code comment says which folder and price-list line it is). Descriptions and specs only say what the photos show. The "New" and "Best Seller" labels are placeholders: tell us which watches really are. Nothing is on sale, so the sale banner, the On Sale page and its links stay hidden until a watch gets a sale price.* | — | `src/data/products.ts` | ⬜ |
| A3 | **Product photos**: at least 2 per watch (full watch + dial close-up), at least 1280 px on the short side. The first photo is the one on the product card: either a plain white background, or a clean studio shot like the cushion photos. **Only Everon-branded watches** (see the photo notes at the end). *The 9 Dec studio photos sit in `assets/images/products/test` because almost all of them show other brands' logos; `launch-check` blocks launch until that folder is deleted.* **Decision, 29 Dec 2026: the owner keeps the current photos for now**, knowing most show other brands' names or logos (risk: Meta/Google ad rejection, takedowns, trademark complaints). `launch-check` still lists it as a reminder. | A2 | `assets/images/products/<slug>-1.jpg`, `-2.jpg`, … | ⬜ |
| A4 | ~~Missing prices~~: done on 2026-12-11 from the updated `Product Price.txt` (D:/Premium-Product-Studio/Male). All 34 watches have real prices, matched to each folder by the brand name on the dial. Couple/Watch-07 now holds a different pair (black and gold, "Crystal Time black dial"), so the red-and-white Crimson Pair was removed; Couple/Watch-08 and Watch-09 were added. | — | `src/data/products.ts` | ✅ |
| A5 | **Delivery terms**: confirm Rs 250 fee, free over Rs 3,000, 2–3 days to major cities and 2–5 days elsewhere, courier name | A courier account that collects Cash on Delivery (e.g. TCS, Leopards, PostEx, Trax, M&P) | `src/config/site.ts` → `shipping` | ⬜ |
| A6 | ~~Exchange and warranty terms~~: dropped on 2026-12-05. The site makes no exchange, change-of-mind return or warranty promise. Since 2026-12-11 it does promise a free replacement for a damaged or wrong watch reported within 24 hours (`site.damaged` in src/config/site.ts, page /policies/returns/). Confirm that this matches how you will handle such orders. | — | — | ✅ |
| A7 | ~~Payment methods~~: decided 29 Dec 2026: **Cash on Delivery** and **Easypaisa** (0333 5885332, the WhatsApp number). Bank transfer and JazzCash removed. The checkout shows the Easypaisa number and the order message says payment will follow on WhatsApp. | — | `src/config/site.ts` → `payments`, `easypaisa` | ✅ |
| A8 | **Read and correct** the three policy pages (Delivery, Privacy, Terms) and the FAQ | A5, A7 (the pages are written from them) | `src/app/policies/[slug]/page.tsx`, `src/data/faq.ts` | ⬜ |
| A9 | ~~About page~~: rewritten 29 Dec 2026 (story, the store in numbers, how ordering works, our promise). It no longer claims Everon designs its own watches. | — | `src/app/about/page.tsx` | ✅ |
| A10 | ~~Contact email and hours~~: email afaqnoor.dev@gmail.com; WhatsApp support confirmed 24/7 (29 Dec 2026). | — | `src/config/site.ts` → `email`, `hours` | ✅ |
| A11 | **Social links**: register @everonpk on Instagram, Facebook and TikTok, *or* tell us to remove the icons. Today they point to profiles that may not exist. | — | `src/config/site.ts` → `social` | ⬜ |
| A12 | **Wordmark**: confirm "EVERON**pk**" (from your logo image) rather than plain "Everon" | — | `src/config/site.ts` → `wordmark` | ⬜ |

### Domain, hosting and going live

| # | Item | Who | Needs first | Status |
|---|------|-----|-------------|--------|
| A13 | **Buy `everonpk.com`** | You | — | ⬜ |
| A14 | **Choose hosting**: Vercel (free, recommended), Netlify / Cloudflare Pages (free), or cPanel/Hostinger (section D) | You | — | ⬜ |
| A15 | **Save the code to a GitHub repository** (Vercel and Netlify build from it; not needed for cPanel) | Dev | A GitHub account, and your OK to commit and push | ⬜ |
| A16 | **Home page, About page and share picture use product photos**. Done 1 Dec 2026: they take their photos from `showcase` at the end of `src/data/products.ts`. When the real products arrive, update that list (and re-check B4). | Dev | A2, A3 | ✅ |
| A17 | **Build and deploy**, connect the domain, check https works and `www.everonpk.com` redirects to `everonpk.com`. cPanel only: uncomment the https redirect and `Strict-Transport-Security` lines in `.htaccess`. | Dev + You (domain settings) | A1–A16 (A15 only for Vercel/Netlify) | ⬜ |
| A18 | **Test on real phones** (one Android, one iPhone): add to cart → Checkout → WhatsApp opens **to the real number** with the order typed in (check the delivery charge and total in the message); "Order on WhatsApp", "Ask about this watch" and the floating button work; menus open and close; nothing spills off the screen | You | A1, A17 | ⬜ |

Everything that search engines and link previews read (sitemap, share pictures, canonical links, llms.txt) has `https://everonpk.com` built into it. **Launch on the final domain.** If you switch to a different domain (e.g. `.pk`), change `url` in `src/config/site.ts` and rebuild.

---

### Orders admin (built 30 Dec 2026)

Every checkout order is saved to the `everon-orders` database (Cloudflare D1) as well as sent on WhatsApp, and appears at **/admin/** (e.g. https://everonpk.afaqnoor-dev.workers.dev/admin/). Prices are re-checked by the server from the catalogue.

| # | Item | How | Status |
|---|------|-----|--------|
| O1 | **Set the admin password** (the panel stays locked until then) | In the project folder: `npx wrangler@4 secret put ADMIN_PASSWORD`, then type a long password. Changing it later signs everyone out. | ⬜ |
| O2 | **New-order alerts on Telegram** (optional, recommended) | Create a bot with @BotFather and send it a message; then `npx wrangler@4 secret put TELEGRAM_BOT_TOKEN` and `… TELEGRAM_CHAT_ID` | ⬜ |
| O3 | **New-order alerts by email** (optional) | Free account at resend.com → API key; then `… secret put RESEND_API_KEY` and `… secret put NOTIFY_EMAIL` (afaqnoor.dev@gmail.com) | ⬜ |
| O4 | **Protect /admin with Cloudflare Access** once the domain is live (optional extra lock) | Zero Trust → Access → Applications → Self-hosted → `everonpk.com/admin*` and `/api/admin*`, allow your email only | ⬜ |

## B. After launch: mandatory (first week)

| # | Item | Needs first | How | Status |
|---|------|-------------|-----|--------|
| B1 | **Google Search Console**: add the site and prove you own it | A13, A17 | Add a **Domain** property and verify it with the DNS TXT record Google gives you, in your domain registrar's settings. No code change or rebuild needed, and it covers www and https too. | ⬜ |
| B2 | **Submit the sitemap** | B1 | In Search Console → Sitemaps, submit `https://everonpk.com/sitemap.xml`. Then URL Inspection → the home page → Request indexing. Only once: the sitemap updates itself on every build. | ⬜ |
| B3 | **Bing Webmaster Tools** | B1 | Sign in and choose **Import from Google Search Console**. It brings the site and sitemap across in a few minutes. Bing's index also feeds ChatGPT search, Copilot and DuckDuckGo. | ⬜ |
| B4 | **Check the link previews** | A3, A17 | Facebook Sharing Debugger on the home page and one product page (press "Scrape again" if the picture is old), then paste a product link into a WhatsApp chat | ⬜ |
| B5 | **Link the site from your profiles**: Instagram, Facebook, TikTok bios and the WhatsApp Business profile point to everonpk.com | A11, A17 | — | ⬜ |

---

## C. Optional: safe to drop or add later

None of these stop the site from working or being found. Drop any of them freely.

| Item | Drop it if… | If you want it |
|------|-------------|----------------|
| **Google Analytics 4** | You don't need visitor numbers | Visitor data only starts from the day it's added; nothing is counted before that. Send the `G-…` ID. |
| **Meta Pixel** | You won't run Facebook/Instagram ads | Add it **before your first paid ad**, ideally at launch so it starts building an audience to advertise to. Send the Pixel ID. Then check `AddToCart`, `InitiateCheckout` and `Lead` events in Meta Events Manager. |
| Search Console *HTML tag* code (`verification.google`) | You verify by DNS (B1), which we recommend | Only needed if you can't edit DNS |
| Bing verification code (`verification.bing`) | You import from Search Console (B3) | — |
| Founder story and photo | The approved generic About text is enough (A9) | Send a few paragraphs and an optional photo |
| Google Rich Results Test | — | Paste a product page URL to see "Product" and "Breadcrumb" detected. The data is generated automatically, so this is only a spot check. |
| PageSpeed Insights | — | Re-measured after the navy & gold redesign (5 Dec 2026), home page: desktop 100 on every score; mobile performance 95, accessibility, best practices and SEO 100 |
| **Newsletter mailing list** | You're happy collecting sign-ups by hand | The home page "Subscribe" form has no mailing-list service behind it yet: it opens WhatsApp with the visitor's email so you can add it to a list yourself. To collect emails automatically, choose a service (Mailchimp, Brevo, …) and we connect the form to it. |
| WhatsApp greeting and away messages, quick replies, WhatsApp catalogue | — | Helpful once orders start |
| **Order confirmation habit** | — | Orders arrive as WhatsApp messages written in the customer's browser. When confirming one, check the prices and total against the price list (a customer could edit the message before sending it). |
| Admin panel to add products and track orders | Editing products in code is fine for now | A separate later phase |
| `llms.txt` | Nothing to drop: it's already built and updates itself | Not mandatory. Google has said it doesn't use it, and the big AI search engines haven't confirmed reading it. It costs nothing, so it stays. |

---

## D. Hosting options (all serve the same `/out` folder)

| Host | Cost | How | Config included |
|------|------|-----|-----------------|
| **Vercel** (recommended) | Free | Import the Git repo at vercel.com; it builds automatically on every push | `vercel.json` |
| Netlify / Cloudflare Pages | Free | Connect the repo; build command `npm run build`, output folder `out` | `public/_headers` |
| cPanel / Hostinger | Paid plan you may already have | Run `npm run build`, then upload the **contents** of `/out` to `public_html` | `public/.htaccess` |
| *Test copy:* Cloudflare Workers | Free | `npm run deploy:preview` builds a **hidden test copy** for https://everonpk.afaqnoor-dev.workers.dev (kept out of search engines) and uploads it with Wrangler. Sign in once with `npx wrangler@4 login`. Not for the real launch: use `npm run build` for that. | `wrangler.jsonc`, `scripts/build-preview.mjs` |

---

## E. Already built (no action needed)

**Search engines (SEO)**
- **Sitemap** (`/sitemap.xml`): every page and every watch, with product photos, rebuilt automatically from the product list on every build. Cart and checkout are left out.
- **robots.txt**: lets all search engines in, keeps cart, checkout and wishlist private, and points to the sitemap
- **Open Graph and X (Twitter) tags** on every page: title, description, link and a 1200×630 share picture. Each watch gets its own picture with its name and price, made from its first photo, so it switches to the real photo automatically.
- A unique title, description and canonical link on every page
- **Structured data** for Google: online store and site search (home page); Product with price, stock, delivery cost and time; breadcrumbs; product lists; FAQ
- App icons and a web manifest, so "Add to Home Screen" shows the Everon icon

**AI answer engines (AEO)**
- `/llms.txt`: a plain-text summary of the store, policies, every product and the FAQ, generated from the live data
- `robots.txt` explicitly welcomes ChatGPT, Claude, Perplexity, Gemini, Apple and Bing crawlers
- FAQ answers are written to be quoted directly. The FAQ and policy facts come from one config file, so they never contradict each other.

**Speed**
- Every page is pre-built static HTML: nothing is computed when a visitor arrives
- Fonts are self-hosted and trimmed to the characters the site uses; product images are served as AVIF/WebP in several sizes
- Animation libraries load after the page is usable; smooth scrolling and parallax are desktop-only
- Long-term caching for build files on every host

**Accessibility and trust**
- Keyboard and screen-reader friendly menus, cart and dialogs
- Wishlist: the heart on every watch saves it to `/wishlist` in the visitor's browser (no account needed)
- All motion switches off for visitors who choose "reduce motion" on their phone or computer
- Security headers on every host, including a Content-Security-Policy; branded 404 and error pages, and a plain fallback page if even the header and footer fail to load
- Automated checks (`npm test`) for the cart, delivery charge, checkout validation, the WhatsApp order message and the catalogue, run before each deploy

---

## Studio photos supplied on 9 Dec 2026 (`Premium-Product-Studio/Male`, `Female`, `Couple`)

193 photos of 32 watches (usually 6 per watch: cushion, dial close-up, side, on the wrist, dark slate, flat lay). All of them are on the test site, in `assets/images/products/test`; they replaced every earlier test photo, including the Obsidian Skeleton. Couple folders 08–10 are empty.

Brand check, for when the real versions are made: only **Male 13** (Everon Jade, the flat green dial) shows no brand. Every other design shows a brand name or logo on the dial, case or clasp: Rolex (Male 01, 02, 09, 11, 12), Hublot (Male 04, 10), Vokai (Male 03, 08), Alpha Time, Feiwo, Ticarto, Auliter, Bubble Time, Nilons, Bolun, Crystal Time, a "Ralex" lookalike and others. The Female 05 photos also show a Gucci-style charm among the jewellery. The real versions need the Everon mark, or a plain dial, instead.

## About the photos supplied on 29 Nov 2026 (`Premium-Product-Studio`, now in `Premium-Product-Studio/Premium-Product-Studio`)

*History: none of these photos are on the site any more (replaced on 9 Dec 2026).*

| Photos | What they show | Used? |
|---|---|---|
| Male: `g3tip2…`, `lkhro0…` (2), `rew0l7…` (2) | Black skeleton watch, grey rubber strap, no visible branding | ✅ Added as **Everon Obsidian Skeleton** (Rs 4,999, a placeholder price to confirm) |
| Male: `apjggr…`, `f4h44d…` (green chronograph) | **Hublot** name and logo on dial, clasp and case back | ❌ |
| Male: `mj4i6n…`, `nx4j1n…`, `st6cug…` (brown skeleton) | **Hublot** logo on dial, crown and strap | ❌ |
| Male: `cychma…`, `qtjwlh…` (rose gold / black) | **Rolex** Yacht-Master name and crown logo | ❌ |
| Male: both videos | The Hublot and Rolex watches above | ❌ |
| Couple: `8cny5p…`, `rptp4x…`, `back`, `hand` | **Ticarto** logo on dial and case back | ❌ |
| Couple: `lo078f…`, `f4psb0…`, `cm8oms…`, `vv08yq…` | **Crystal Time** logo on dial and case back | ❌ |
| Female: `8e6bwx…` (watch and jewellery set) | Another brand's "W" logo and name on the dial | ❌ |

Selling a watch pictured with another company's name or logo is trademark infringement. Marketplaces, Meta ads and payment providers remove such listings, and it can lead to legal action. It also contradicts the Everon own-label brand. To use these designs: have the images regenerated with the **Everon** logo (or a plain dial) in place of the other brand, or photograph the actual Everon-branded stock.

### Dummy photos supplied on 1 Dec 2026 (`tesesre/Premium-Product-Studio`, 104 photos)

*History: replaced on 9 Dec 2026.* Supplied **for testing only**. The real photos will be similar. 70 of them make up the 17 test products in `assets/images/products/test`. Left out: the Nautilus-style six-colour set, the silver jewellery set and the copper chronograph pair (too few usable shots), plus two photos with a "Galaxy A16" phone watermark.

Brand check, for when the real versions are made: only the **gold/gunmetal couple pair** (Gilded Pair) is fully clean. The **engraved gold ladies' watch** (Zari) has no real brand but garbled AI lettering on the dial. Every other design shows a brand name or logo (Hublot, Rolex, a "Ralex" lookalike, Ticarto, Crystal Time, Bubble Time, Alpha Time and others), so the real versions need the Everon mark instead.
