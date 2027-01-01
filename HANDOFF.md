# Everon store: handoff (updated 2 Jan 2027)

This file covers the state of the store at the end of December 2026: what is built, how it runs, how to change
and deploy it, and what is still waiting. Read it before changing anything. The README covers day-to-day
editing (prices, photos, settings), and [LAUNCH-CHECKLIST.md](LAUNCH-CHECKLIST.md) tracks everything needed
before going live.

## The owner
- Afaq, Android/Frontend developer in Pakistan (PKT, UTC+5). Talks in **Roman Urdu**, so reply in Roman Urdu.
  Code, file names and site copy stay in English.
- The owner likes to check every change on the live staging site, so **deploy and push after each change**
  unless they say otherwise.

## Where things live
| What | Where |
| --- | --- |
| Code | GitHub `afaqnoor/EveronPK`, branch `master` (the repo is public; making it private is recommended) |
| Staging site | https://everonpk.afaqnoor-dev.workers.dev (noindex, robots `Disallow: /`) |
| Orders admin | https://everonpk.afaqnoor-dev.workers.dev/admin/ |
| Hosting | The owner's own Cloudflare account: Worker `everonpk` + static assets + D1 database `everon-orders` |
| Final domain | everonpk.com, **not bought yet** |
| Old QA report | `EVERON-QA-HANDOFF.md` (outside the repo). All its bugs (BUG-001 to BUG-008) are fixed and tested |

## Business decisions (do not change without asking)
- **Payment:** Cash on Delivery and Easypaisa (0333 5885332) only. No cards.
- **Contact:** WhatsApp 0333 5885332 (`923335885332`), available 24/7. Email afaqnoor.dev@gmail.com.
- **Delivery:** Rs 250, free over Rs 3,000.
- **Returns:** none, and no warranty (decided 5 Dec 2026). The only policy is "Damaged or wrong item":
  report within 24 hours. Avoid wording that promises returns, exchanges or a warranty.
- **Photos:** keep the current studio photos for now, even though many show other brands' logos.
  `npm run launch-check` still flags them; that is known and accepted for staging.
- **About page:** must not claim Everon designs its own watches.
- Social links, courier account and domain will come from the owner later.

## Stack
- Next.js 16 App Router with `output: "export"` and `trailingSlash`, React 19, Tailwind 4, TypeScript.
  Read `AGENTS.md`: this Next.js differs from older versions, so check `node_modules/next/dist/docs/`.
- The static `/out` folder is served by a Cloudflare Worker (`worker/index.ts`) with the `ASSETS` binding.
  `run_worker_first: ["/api/*"]` sends only API calls through the Worker code.
- `scripts/defer-hydration.mjs` (postbuild) delays the app JS until first paint or first tap, for speed.
  An inline "early taps" script in `layout.tsx` (`src/components/HydrationReady.tsx`) replays taps made before
  the JS loads. This was the BUG-001 fix, so keep it if you touch either one.
- Tests use Node's built-in runner: `npm test` (325 tests, all passing on 2 Jan 2027).

## Catalogue
- `src/data/products.ts`: **34 products** (Male 14, Female 11, Couple 9). Photos are in
  `assets/images/products/test`.
- Men's prices come from the owner's `Watch_Price_List.txt` (Dec 2026).
- `waterResistant: true` is set on **noir, espresso and meridian**. They show a water badge on cards, an info box
  on the product page and a "Water resistant" filter chip in the shop.
- Product gallery: animated prev/next arrows, swipe, keyboard, counter, and a 3D tilt with glare on hover
  (`.tilt-frame` / `.tilt-glare` in `globals.css`).
- Search understands typos and Roman Urdu words (`src/lib/search.ts`).

## Orders (built 30 Dec 2026)
How an order flows:
1. The customer fills in checkout (`src/app/checkout/CheckoutForm.tsx`) and presses **Confirm order**
   (the main button, since 2 Jan 2027). The order is placed on the site; WhatsApp does not open.
   "Order on WhatsApp instead" is a second button: it saves the order too and opens WhatsApp in the same tap.
2. The page POSTs to `/api/orders` and waits. If the server can't be reached, the form and cart stay and the
   customer sees an error with the WhatsApp option.
3. The Worker validates the order and **re-prices it from `products.ts`**, so the prices the browser sends are
   ignored. It also checks the origin, rate-limits to 8 orders per 10 minutes per IP, catches double
   submits, and has a honeypot field for bots. Then it saves the order to D1 with a ref like `EV-AB12CD`.
   While it saves, the button plays a delivery-truck animation (`components/OrderButton.tsx`, CSS under
   "order button" in globals.css): the truck drives in, a parcel drops on, the road moves until the server
   answers, then the truck drives off and "Order placed" shows. It waits as long as the server needs; on a
   failure it goes back to the normal button. The cart is cleared only at the end, or the page would switch
   to "cart is empty" mid-animation.
4. The customer sees "Thank you! Your order is placed" with the ref and the next steps (we contact them on
   their number; Easypaisa customers then pay).
5. **New-order alerts in the admin panel** (`Shell` in AdminApp.tsx): it polls `/api/admin/stats?since=` every
   15 s and, for each new order, plays a chime, shows a pop-up card, vibrates, shows a browser notification
   and puts "(1) New order" in the tab title, while the panel is open.
6. **Phone alerts (Web Push), built 2 Jan 2027:** for every new order, each device that pressed "Turn on phone
   alerts" in the admin gets a real notification, **even with the panel closed and the phone locked**.
   `worker/push.ts` encrypts (RFC 8291) and signs (VAPID) with built-in Web Crypto, no packages;
   `public/admin/sw.js` (scope /admin/) shows it, and a tap opens that order. Devices are in the D1 table
   `push_subs`; dead ones (404/410) are removed automatically. Android Chrome works directly. **iPhone needs
   iOS 16.4+ and the admin added to the Home Screen** (`public/admin/manifest.webmanifest`). Tested end to end
   through Google's push service on 2 Jan 2027 (`tests/push.test.ts` also decrypts a message like a browser).
7. Optional alerts go out to Telegram and/or email (Resend), if those secrets are set.

Files:
| File | Job |
| --- | --- |
| `worker/index.ts` | Routes: `POST /api/orders`, `/api/admin/login`, `logout`, `me`, `stats`, `GET /api/admin/orders`, `GET`/`PATCH /api/admin/orders/EV-XXXXXX` |
| `worker/auth.ts` | Admin login: `ADMIN_PASSWORD`, an HMAC-signed 14-day cookie `everon_admin` (Path=/api/admin), lockout after repeated wrong passwords |
| `worker/db.ts` | D1 queries |
| `worker/notify.ts` | Telegram and Resend alerts |
| `src/lib/orders.ts` | Shared: statuses, `readOrder` validation and pricing, WhatsApp text for the customer at each status |
| `migrations/0001_orders.sql` | Tables `orders`, `order_events`, `login_attempts` |
| `migrations/0002_visits.sql` | Tables `hits` and `live` (own visitor analytics) |
| `src/app/admin/AdminApp.tsx` | Admin panel: Orders view, new-order alerts |
| `src/app/admin/Traffic.tsx` | Admin panel: Visitors view |
| `src/app/admin/PushAlerts.tsx`, `worker/push.ts`, `public/admin/sw.js`, `migrations/0003_push.sql` | Phone alerts |

**Admin panel:** sales cards (today, 7 days, 30 days, waiting), status tabs (New, Confirmed, Shipped,
Delivered, Cancelled, Returned), search by ref, phone, name or city, and auto-refresh every 60 s. Each order
has a next-step button, a "Delete this order" (asks for the admin password again; for test orders, real ones
should be Cancelled instead), a ready-made WhatsApp message to the customer, address copy, an Easypaisa "paid"
tick, a tracking number, a private note and a history. A link to `/admin/#EV-XXXXXX` opens that order.

**Secrets** (set with `npx wrangler@4 secret put NAME`, never put in code or chat):
| Secret | Needed for | State on 31 Dec 2026 |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Admin panel. Without it, admin APIs return 503 `not_configured` | Set by the owner (1 Jan 2027) |
| `VAPID_PRIVATE_JWK` (+ `VAPID_PUBLIC_KEY` in wrangler.jsonc `vars`) | Phone alerts. Changing the pair means every device must turn alerts on again | Set 2 Jan 2027 |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | New-order message on Telegram | Optional, not set |
| `RESEND_API_KEY`, `NOTIFY_EMAIL` | New-order email | Optional, not set |

For local work, `.dev.vars` holds a test `ADMIN_PASSWORD`. It is git-ignored and local only.

## Own visitor analytics: admin → Visitors (built 2 Jan 2027)
- Works without Google: `src/lib/stats.ts` sends every page view, the events below and a "still here" ping every
  45 s to `POST /api/t` (batched, `sendBeacon`). `worker/visits.ts` stores them in D1 and `GET /api/admin/traffic`
  adds them up.
- The Visitors tab shows: visitors online now (last 2 min) and the pages they are on; for today / 7 / 30 days
  the visitors, page views, watches viewed, add to cart, orders and order rate; visitors by hour or day; the
  visit → order funnel; most viewed / most added watches, top pages, most clicked buttons, searches, sources
  (Instagram, Facebook, Google, `?utm_source=`…), cities, devices; and a live feed of the last 30 minutes.
- No IPs or names are stored: a visitor is a random id in localStorage. Bots, link previews and headless
  browsers are ignored (`isBot`). Data older than 120 days is deleted.
- Signing in to the admin on a device stops counting that device (`everon-no-stats` in localStorage), so the
  owner's own browsing doesn't count. There is a checkbox for it at the bottom of the Visitors tab.
- Browser tests must set a normal user agent, since headless Chrome is treated as a bot.

## Google Analytics, Clarity, Meta Pixel (built 30 Dec 2026)
- GA4, Microsoft Clarity and Meta Pixel are wired up but **stay off until their IDs are filled in**
  `src/config/site.ts` → `analytics: { ga4, metaPixel, clarity }`. All three are empty now.
- `src/lib/analytics.ts` has `track()`. A boot script in `<head>` queues events that fire before the
  trackers load.
- Tracked: view_item, select_item, add_to_cart (with the button that did it), buy_now, quantity changes,
  remove, view_cart, wishlist, search (term and result count), filter, sort, gallery photo changes,
  begin_checkout, add_payment_info, checkout_error, generate_lead, purchase, newsletter sign-up, WhatsApp and
  email clicks, and every other click as `ui_click` with its label and `data-area`.
- The checkout form is masked in Clarity recordings (`data-clarity-mask`). Admin is excluded (`data-no-track`).
- The CSP in `public/_headers` (plus `.htaccess` and `vercel.json`) already allows these trackers.

## Commands
```bash
npm install
npm run dev              # local site (no Worker/API)
npm test                 # 325 tests
npm run typecheck
npx eslint src worker tests
npm run deploy:preview   # build for staging (noindex) and deploy Worker + site to Cloudflare
npx wrangler@4 dev       # local Worker + API + local D1, after a build (uses .dev.vars)
npx wrangler@4 d1 migrations apply everon-orders --remote   # after adding a migration
```
Run tests, typecheck and lint before every deploy. On Windows Git Bash, prefix commands that take URL paths
with `MSYS_NO_PATHCONV=1`.

## Still to do
1. **Owner:** place one test order on staging and cancel it in the admin afterwards.
2. **Owner:** send the GA4 ID (`G-…`) and Clarity project ID. Send the Meta Pixel ID before running ads.
   Then put them in `site.ts` and deploy.
3. **Owner:** open `/admin/` on the phone and press "Turn on phone alerts" (iPhone: Add to Home Screen first).
   Telegram is now optional.
4. Social links: the owner will share them. Update `site.ts`, or remove the icons that are not used.
5. Courier account: then add a "Track your order" page (the admin already stores tracking numbers).
6. Domain everonpk.com: switch the production build to it, remove noindex, and put Cloudflare Access in front
   of `/admin` as a second lock. See LAUNCH-CHECKLIST.md, sections A and O1 to O4.
7. Real Everon product photos to replace the studio photos, when available.
8. Make the GitHub repo private.

## Recent history
| Commit | What |
| --- | --- |
| (2 Jan 2027) | Truck animation on the checkout's Confirm order button (components/OrderButton.tsx) |
| 16c67d2 | Delete an order from the admin (password asked again); test data cleared from the live database |
| c9d8863 | Notification badge |
| dd73ece | Phone alerts (Web Push) for new orders |
| ab9ffb2 | Confirm orders on the site, new-order alerts, Visitors analytics in the admin |
| 8ab726c | HANDOFF.md |
| ea9b498 | Orders saved on the site, plus the orders admin panel |
| 7c23166 | Analytics: every click and the whole shopping journey |
| 7a2e3f3 | Easypaisa payments, a fuller About page, contact details confirmed |
| 9eaae84 | New WhatsApp number and contact email |
| 02b47b6 | New men's prices, water-resistant watches marked |
| 57ff926 | 3D tilt on product photos |
