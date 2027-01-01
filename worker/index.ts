import { isStatus, readOrder, REF, type NewOrder } from "@/lib/orders";
import { orderRef } from "@/lib/order";
import { clearCookie, makeSession, passwordMatches, readCookie, SESSION_COOKIE, sessionCookie, sessionKey, sessionValid, sha256 } from "./auth";
import * as db from "./db";
import type { Ctx, Env } from "./env";
import { notifyNewOrder, pushAll, pushReady } from "./notify";
import { readSubscription } from "./push";
import { saveHits, traffic } from "./visits";
import { deviceOf, isBot, isRange, readHits } from "@/lib/visits";

/**
 * The store's server (a Cloudflare Worker). The site itself is static files (env.ASSETS); only
 * /api/* comes here (see run_worker_first in wrangler.jsonc):
 *
 *   POST  /api/orders                  checkout saves an order
 *   POST  /api/admin/login             { password } → session cookie
 *   POST  /api/admin/logout
 *   GET   /api/admin/me                200 when signed in
 *   GET   /api/admin/orders            ?status=new|…|open&q=&before=&limit=
 *   GET   /api/admin/orders/EV-XXXXXX  order + history
 *   PATCH /api/admin/orders/EV-XXXXXX  { status?, paid?, tracking?, adminNote? }
 *   DELETE /api/admin/orders/EV-XXXXXX { password }  removes it for good (asks for the password again)
 *   GET   /api/admin/stats             ?since=ms also lists orders placed after that (new-order alerts)
 *   GET   /api/admin/traffic           ?range=today|7d|30d  visitors, live, top pages/products/clicks
 *   GET   /api/admin/push              phone alerts: public key + devices that have them on
 *   POST  /api/admin/push/subscribe    { subscription, device }
 *   POST  /api/admin/push/unsubscribe  { endpoint }
 *   POST  /api/admin/push/test         { endpoint? }  sends a test alert
 *   POST  /api/t                       the site's own visitor tracker (lib/stats.ts)
 */
const worker = {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    try {
      return await api(request, env, ctx, url);
    } catch (e) {
      console.error(e);
      return json({ error: "server" }, 500);
    }
  },
};
export default worker;

const MAX_BODY = 16_000;

function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
      "x-content-type-options": "nosniff",
      ...headers,
    },
  });
}

async function body(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > MAX_BODY) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Requests that change something must come from the site's own pages (blocks other sites posting here). */
function sameOrigin(request: Request, url: URL) {
  const origin = request.headers.get("origin");
  return !origin || origin === url.origin;
}

const ipHash = (request: Request, env: Env) => sha256(`${request.headers.get("cf-connecting-ip") ?? "local"}|${env.SESSION_SECRET ?? env.ADMIN_PASSWORD ?? "everon"}`);

async function api(request: Request, env: Env, ctx: Ctx, url: URL): Promise<Response> {
  const path = url.pathname.replace(/\/+$/, "");
  const method = request.method;
  if (method !== "GET" && method !== "HEAD" && !sameOrigin(request, url)) return json({ error: "origin" }, 403);

  if (path === "/api/orders" && method === "POST") return createOrder(request, env, ctx, url);
  if (path === "/api/t" && method === "POST") return collect(request, env, ctx);

  if (path.startsWith("/api/admin")) return admin(request, env, url, path, method);

  return json({ error: "not_found" }, 404);
}

async function createOrder(request: Request, env: Env, ctx: Ctx, url: URL) {
  const now = Date.now();
  const read = readOrder(await body(request));
  if (!read.ok) {
    // a bot filling the hidden field is told "thanks", so it doesn't learn to avoid it
    if (read.error === "spam") return json({ ok: true, ref: "EV-000000" });
    return json({ ok: false, error: read.error, fields: read.fields }, 400);
  }
  let order: NewOrder = read.order;

  const hash = await ipHash(request, env);
  if ((await db.recentOrdersFrom(env.DB, hash, now - 10 * 60_000)) >= 8) return json({ ok: false, error: "too_many" }, 429);

  // the same order sent twice (a double tap, or "place order" again after a refresh): keep the first
  const dup = await db.findDuplicate(env.DB, order, now);
  if (dup) return json({ ok: true, ref: dup.ref, duplicate: true });

  const meta = { now, country: (request.headers.get("cf-ipcountry") ?? "").slice(0, 2), ipHash: hash };
  if (!(await db.insertOrder(env.DB, order, meta))) {
    // that reference was already taken by a different order (very unlikely): give this one a new one
    order = { ...order, ref: orderRef(now, Math.random) };
    if (!REF.test(order.ref) || !(await db.insertOrder(env.DB, order, meta))) return json({ ok: false, error: "server" }, 500);
  }

  ctx.waitUntil(notifyNewOrder(env, order, `${url.origin}/admin/#${order.ref}`));
  return json({ ok: true, ref: order.ref, total: order.total }, 201);
}

/** Visitor hits from lib/stats.ts. Always answers 204 quickly; the saving happens after the reply. */
async function collect(request: Request, env: Env, ctx: Ctx) {
  const done = new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  const ua = request.headers.get("user-agent") ?? "";
  if (isBot(ua)) return done;
  const batch = readHits(await body(request));
  if (!batch) return done;
  const cf = (request as Request & { cf?: { city?: string; country?: string } }).cf;
  const where = {
    device: deviceOf(ua),
    city: (cf?.city ?? "").slice(0, 40),
    country: (cf?.country ?? request.headers.get("cf-ipcountry") ?? "").slice(0, 2),
  };
  ctx.waitUntil(saveHits(env.DB, batch, where, Date.now()).catch((e) => console.error("hits", e)));
  return done;
}

async function admin(request: Request, env: Env, url: URL, path: string, method: string): Promise<Response> {
  const secure = url.protocol === "https:";
  if (!env.ADMIN_PASSWORD) return json({ error: "not_configured" }, 503);
  const key = sessionKey(env);

  if (path === "/api/admin/login" && method === "POST") {
    const now = Date.now();
    const hash = await ipHash(request, env);
    if ((await db.failedLogins(env.DB, hash, now - 15 * 60_000)) >= 8) return json({ error: "locked" }, 429);
    const b = (await body(request)) as { password?: unknown } | null;
    const password = typeof b?.password === "string" ? b.password : "";
    if (!(await passwordMatches(password, env.ADMIN_PASSWORD))) {
      await db.recordFailedLogin(env.DB, hash, now);
      await new Promise((r) => setTimeout(r, 600));
      return json({ error: "wrong_password" }, 401);
    }
    return json({ ok: true }, 200, { "set-cookie": sessionCookie(await makeSession(key, now), secure) });
  }
  if (path === "/api/admin/logout" && method === "POST") return json({ ok: true }, 200, { "set-cookie": clearCookie(secure) });

  if (!(await sessionValid(key, readCookie(request, SESSION_COOKIE)))) return json({ error: "signed_out" }, 401);

  if (path === "/api/admin/me") return json({ ok: true });

  if (path === "/api/admin/stats" && method === "GET") {
    const now = Date.now();
    const since = Number(url.searchParams.get("since"));
    const fresh = since > 0 ? await db.ordersSince(env.DB, Math.max(since, now - 86_400_000)) : [];
    return json({ ...(await db.stats(env.DB, now)), fresh, now });
  }

  if (path.startsWith("/api/admin/push")) {
    if (!pushReady(env)) return json({ error: "push_not_configured" }, 503);
    if (path === "/api/admin/push" && method === "GET") {
      const devices = (await db.pushSubs(env.DB)).map((s) => ({ endpoint: s.endpoint, device: s.device, createdAt: s.created_at, lastOk: s.last_ok }));
      return json({ publicKey: env.VAPID_PUBLIC_KEY, devices });
    }
    const b = (await body(request)) as Record<string, unknown> | null;
    if (path === "/api/admin/push/subscribe" && method === "POST") {
      const sub = readSubscription(b);
      if (!sub) return json({ error: "invalid" }, 400);
      const device = typeof b?.device === "string" ? b.device.slice(0, 60) : "";
      await db.savePushSub(env.DB, { endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth, device }, Date.now());
      return json({ ok: true });
    }
    if (path === "/api/admin/push/unsubscribe" && method === "POST") {
      if (typeof b?.endpoint === "string") await db.deletePushSub(env.DB, b.endpoint);
      return json({ ok: true });
    }
    if (path === "/api/admin/push/test" && method === "POST") {
      const only = typeof b?.endpoint === "string" ? b.endpoint : undefined;
      const results = await pushAll(env, { title: "🔔 Everon alerts are on", body: "You'll get a notification like this for every new order.", url: "/admin/", tag: "test" }, only);
      return json({ sent: results.filter((r) => r.status >= 200 && r.status < 300).length, results: results.map((r) => r.status) });
    }
    return json({ error: "not_found" }, 404);
  }

  if (path === "/api/admin/traffic" && method === "GET") {
    const range = url.searchParams.get("range");
    return json(await traffic(env.DB, isRange(range) ? range : "today", Date.now()));
  }

  if (path === "/api/admin/orders" && method === "GET") {
    const s = url.searchParams.get("status") ?? "";
    const status = s === "open" ? "open" : isStatus(s) ? s : undefined;
    const before = Number(url.searchParams.get("before")) || undefined;
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit")) || 50));
    const q = (url.searchParams.get("q") ?? "").trim().slice(0, 60) || undefined;
    return json({ orders: await db.listOrders(env.DB, { status, q, before, limit }) });
  }

  const m = path.match(/^\/api\/admin\/orders\/(EV-[A-Z0-9]{6})$/);
  if (m) {
    const ref = m[1];
    if (method === "GET") {
      const order = await db.getOrder(env.DB, ref);
      return order ? json({ order, events: await db.getEvents(env.DB, ref) }) : json({ error: "not_found" }, 404);
    }
    if (method === "DELETE") {
      // deleting can't be undone, so the password is asked again (and wrong tries count towards the lock)
      const now = Date.now();
      const hash = await ipHash(request, env);
      if ((await db.failedLogins(env.DB, hash, now - 15 * 60_000)) >= 8) return json({ error: "locked" }, 429);
      const b = (await body(request)) as { password?: unknown } | null;
      if (!(await passwordMatches(typeof b?.password === "string" ? b.password : "", env.ADMIN_PASSWORD))) {
        await db.recordFailedLogin(env.DB, hash, now);
        return json({ error: "wrong_password" }, 403);
      }
      return (await db.deleteOrder(env.DB, ref)) ? json({ ok: true }) : json({ error: "not_found" }, 404);
    }
    if (method === "PATCH") {
      const b = (await body(request)) as Record<string, unknown> | null;
      if (!b) return json({ error: "invalid" }, 400);
      const change: db.OrderChange = {};
      if (b.status !== undefined) {
        if (!isStatus(b.status)) return json({ error: "invalid" }, 400);
        change.status = b.status;
      }
      if (typeof b.paid === "boolean") change.paid = b.paid;
      if (typeof b.tracking === "string") change.tracking = b.tracking.trim().slice(0, 60);
      if (typeof b.adminNote === "string") change.adminNote = b.adminNote.trim().slice(0, 500);
      const order = await db.updateOrder(env.DB, ref, change, Date.now());
      return order ? json({ order, events: await db.getEvents(env.DB, ref) }) : json({ error: "not_found" }, 404);
    }
  }

  return json({ error: "not_found" }, 404);
}
