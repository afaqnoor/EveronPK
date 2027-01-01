/**
 * The store's own visitor analytics (shown in the admin panel's Visitors tab). Shared by the browser
 * side (lib/stats.ts sends hits) and the server (worker/visits.ts stores them), so both agree on
 * what a hit looks like. No personal data: a visitor is a random id kept in the browser.
 */

/** Events worth keeping. Anything else a browser sends is dropped. */
export const HIT_NAMES = [
  "page_view",
  "ping", // "still here" every 45 s while a tab is open: only updates who is online
  "view_item",
  "select_item",
  "add_to_cart",
  "remove_from_cart",
  "view_cart",
  "begin_checkout",
  "add_payment_info",
  "checkout_error",
  "purchase",
  "add_to_wishlist",
  "remove_from_wishlist",
  "search",
  "filter",
  "sort",
  "gallery_photo",
  "contact",
  "sign_up",
  "ui_click",
] as const;
export type HitName = (typeof HIT_NAMES)[number];
const NAMES = new Set<string>(HIT_NAMES);

export type Hit = { name: HitName; path: string; label: string; area: string; value: number };
export type HitBatch = { vid: string; sid: string; source: string; hits: Hit[] };

export const MAX_HITS = 30;
const ID = /^[a-z0-9]{8,24}$/;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "");

/** Checks what a browser sent. Null when it isn't a batch of hits from our own tracker. */
export function readHits(body: unknown): HitBatch | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const vid = str(b.v, 24);
  const sid = str(b.s, 24);
  if (!ID.test(vid) || !ID.test(sid) || !Array.isArray(b.h)) return null;
  const hits: Hit[] = [];
  for (const raw of b.h.slice(0, MAX_HITS)) {
    if (!raw || typeof raw !== "object") continue;
    const h = raw as Record<string, unknown>;
    if (typeof h.n !== "string" || !NAMES.has(h.n)) continue;
    const path = str(h.p, 120);
    const value = Number(h.v);
    hits.push({
      name: h.n as HitName,
      path: path.startsWith("/") ? path : "",
      label: str(h.l, 80),
      area: str(h.a, 40),
      value: Number.isFinite(value) && value > 0 && value < 10_000_000 ? Math.round(value) : 0,
    });
  }
  if (!hits.length) return null;
  return { vid, sid, source: str(b.r, 60).toLowerCase().replace(/[^a-z0-9._-]/g, ""), hits };
}

/** Crawlers, previews and test browsers, which shouldn't count as visitors. */
export const isBot = (ua: string) => !ua || /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|facebookexternalhit|whatsapp|curl|wget|python|node-fetch/i.test(ua);

export function deviceOf(ua: string): "mobile" | "tablet" | "desktop" {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android/i.test(ua)) return "mobile";
  return "desktop";
}

/**
 * Where a visit came from, as a short name: "instagram", "facebook", "google", "whatsapp", another
 * site's domain, or "" (typed in, a bookmark or an app that hides it). A ?utm_source= wins.
 */
export function sourceOf(referrer: string, utm: string, ownHost: string): string {
  const u = utm.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 40);
  if (u) return u;
  let host = "";
  try {
    host = new URL(referrer).hostname.toLowerCase().replace(/^(www|m|l|lm|web)\./, "");
  } catch {
    return "";
  }
  if (!host || host === ownHost.replace(/^www\./, "")) return "";
  const known: [RegExp, string][] = [
    [/(^|\.)instagram\.com$/, "instagram"],
    [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "facebook"],
    [/(^|\.)google\./, "google"],
    [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp"],
    [/(^|\.)tiktok\.com$/, "tiktok"],
    [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
    [/(^|\.)bing\.com$/, "bing"],
    [/(^|\.)(t\.co|twitter\.com|x\.com)$/, "x"],
  ];
  return known.find(([re]) => re.test(host))?.[1] ?? host.slice(0, 60);
}

export type Range = "today" | "7d" | "30d";
export const isRange = (r: unknown): r is Range => r === "today" || r === "7d" || r === "30d";

/** A visitor counts as online for this long after their last page or "still here" ping. */
export const LIVE_MS = 2 * 60_000;
