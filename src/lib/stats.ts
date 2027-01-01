import { sourceOf, type HitName } from "./visits";

/**
 * The store's own visitor tracker, for the admin panel's Visitors tab (worker/visits.ts). Works
 * without Google Analytics: every page, product view, add to cart, search and click is sent to
 * /api/t in small batches. A visitor is a random id kept in this browser; nothing personal is sent.
 *
 * Not sent: from the admin panel, or from a browser where the admin signed in (so the owner's own
 * browsing doesn't count; see NO_STATS_KEY), or where the server isn't there (a plain static host
 * just answers 404 and nothing breaks).
 */
export const NO_STATS_KEY = "everon-no-stats";
const VISITOR_KEY = "everon-vid";
const SESSION_KEY = "everon-sid";
const ENDPOINT = "/api/t";
const PING_MS = 45_000;

type Wire = { n: HitName; p?: string; l?: string; a?: string; v?: number };

const queue: Wire[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;
let started = false;
let ids: { v: string; s: string; newSession: boolean } | null | undefined;

const randomId = () => {
  const a = new Uint8Array(9);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => (b % 36).toString(36)).join("") + Date.now().toString(36).slice(-6);
};

function getIds() {
  if (ids !== undefined) return ids;
  try {
    if (localStorage.getItem(NO_STATS_KEY) === "1" || location.pathname.startsWith("/admin")) return (ids = null);
    let v = localStorage.getItem(VISITOR_KEY);
    if (!v || !/^[a-z0-9]{8,24}$/.test(v)) localStorage.setItem(VISITOR_KEY, (v = randomId()));
    let s = sessionStorage.getItem(SESSION_KEY);
    const newSession = !s;
    if (!s || !/^[a-z0-9]{8,24}$/.test(s)) sessionStorage.setItem(SESSION_KEY, (s = randomId()));
    return (ids = { v, s, newSession });
  } catch {
    return (ids = null); // storage blocked: don't count this visitor rather than count them twice
  }
}

/** Where this visit came from; sent with the first page view of a session only. */
function source() {
  return sourceOf(document.referrer, new URLSearchParams(location.search).get("utm_source") ?? "", location.hostname);
}

function flush() {
  clearTimeout(timer);
  timer = undefined;
  const who = getIds();
  if (!who || !queue.length) return;
  const h = queue.splice(0, 30);
  const payload: Record<string, unknown> = { v: who.v, s: who.s, h };
  if (who.newSession && h.some((x) => x.n === "page_view")) {
    payload.r = source();
    who.newSession = false;
  }
  const body = JSON.stringify(payload);
  // text/plain keeps it a "simple" request; sendBeacon survives the tab closing
  const blob = new Blob([body], { type: "text/plain" });
  if (!(navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, blob))) {
    void fetch(ENDPOINT, { method: "POST", body, keepalive: true, headers: { "content-type": "text/plain" } }).catch(() => {});
  }
  if (queue.length) flush();
}

function start() {
  if (started) return;
  started = true;
  addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });
  // "still here", so the admin's "online now" stays right while someone reads a page
  setInterval(() => {
    if (document.visibilityState === "visible") hit("ping");
  }, PING_MS);
}

export function hit(name: HitName, data: { label?: string; area?: string; value?: number } = {}) {
  if (typeof window === "undefined" || !getIds()) return;
  start();
  const w: Wire = { n: name, p: location.pathname };
  if (data.label) w.l = data.label.slice(0, 80);
  if (data.area) w.a = data.area.slice(0, 40);
  if (data.value) w.v = Math.round(data.value);
  queue.push(w);
  if (queue.length >= 20) flush();
  else if (!timer) timer = setTimeout(flush, name === "page_view" || name === "purchase" ? 300 : 2000);
}

/** Stop or restart counting this browser (the admin panel turns it off for the owner's devices). */
export function setCounting(on: boolean) {
  try {
    if (on) localStorage.removeItem(NO_STATS_KEY);
    else localStorage.setItem(NO_STATS_KEY, "1");
  } catch {
    /* storage blocked */
  }
  ids = undefined;
}

export function isCounting() {
  try {
    return localStorage.getItem(NO_STATS_KEY) !== "1";
  } catch {
    return false;
  }
}
