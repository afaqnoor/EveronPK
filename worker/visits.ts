import { getProduct } from "@/data/products";
import { startOfPkDay } from "@/lib/orders";
import { LIVE_MS, type HitBatch, type Range } from "@/lib/visits";
import type { D1Database } from "./env";

/** Storing visitor hits and adding them up for the admin panel (schema: migrations/0002_visits.sql). */

export type Where = { device: string; city: string; country: string };

const KEEP_DAYS = 120;
const PK_OFFSET = 5 * 3_600_000;

export async function saveHits(db: D1Database, batch: HitBatch, where: Where, now: number) {
  const real = batch.hits.filter((h) => h.name !== "ping");
  const last = [...batch.hits].reverse().find((h) => h.path)?.path ?? "";
  const statements = real.map((h) =>
    db
      .prepare(`INSERT INTO hits (at, vid, sid, name, path, label, area, value, source, device, city, country) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(now, batch.vid, batch.sid, h.name, h.path, h.label, h.area, h.value, h.name === "page_view" ? batch.source : "", where.device, where.city, where.country),
  );
  statements.push(
    db
      .prepare(
        `INSERT INTO live (vid, at, path, city, device) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(vid) DO UPDATE SET at = excluded.at, path = CASE WHEN excluded.path = '' THEN live.path ELSE excluded.path END, city = excluded.city, device = excluded.device`,
      )
      .bind(batch.vid, now, last, where.city, where.device),
  );
  // now and then, forget old data so the database stays small
  if (Math.random() < 0.01) {
    statements.push(db.prepare(`DELETE FROM hits WHERE at < ?`).bind(now - KEEP_DAYS * 86_400_000));
    statements.push(db.prepare(`DELETE FROM live WHERE at < ?`).bind(now - 86_400_000));
  }
  await db.batch(statements);
}

const since = (range: Range, now: number) => startOfPkDay(now) - (range === "7d" ? 6 : range === "30d" ? 29 : 0) * 86_400_000;

const productName = (slug: string) => getProduct(slug)?.name.replace(/^Everon /, "") ?? slug;

type Count = { key: string; n: number };

/** Everything the Visitors tab shows, for one date range (in Pakistan time). */
export async function traffic(db: D1Database, range: Range, now: number) {
  const from = since(range, now);
  const liveFrom = now - LIVE_MS;

  const top = (sql: string, ...args: unknown[]) =>
    db
      .prepare(sql)
      .bind(from, ...args)
      .all<Count>()
      .then((r) => r.results);
  const topOf = (name: string, col = "label", limit = 8) =>
    top(`SELECT ${col} AS key, COUNT(*) AS n FROM hits WHERE at >= ? AND name = ? AND ${col} != '' GROUP BY ${col} ORDER BY n DESC LIMIT ?`, name, limit);
  const sessionsWith = (name: string) =>
    db.prepare(`SELECT COUNT(DISTINCT sid) AS n FROM hits WHERE at >= ? AND name = ?`).bind(from, name).first<{ n: number }>().then((r) => r?.n ?? 0);

  // hours of today, or days of the range, in Pakistan time
  const bucket = range === "today" ? `((at + ${PK_OFFSET}) / 3600000) % 24` : `(at + ${PK_OFFSET}) / 86400000`;

  const [liveRows, livePages, totals, series, visited, viewed, carted, checkout, bought, orders, pages, products, addedProducts, clicks, searches, sources, devices, cities, feed] =
    await Promise.all([
      db.prepare(`SELECT COUNT(*) AS n FROM live WHERE at >= ?`).bind(liveFrom).first<{ n: number }>(),
      db.prepare(`SELECT path AS key, COUNT(*) AS n FROM live WHERE at >= ? GROUP BY path ORDER BY n DESC LIMIT 6`).bind(liveFrom).all<Count>(),
      db
        .prepare(
          `SELECT COUNT(DISTINCT vid) AS visitors, COUNT(DISTINCT sid) AS sessions,
             SUM(name = 'page_view') AS pageViews, SUM(name = 'view_item') AS productViews,
             SUM(name = 'add_to_cart') AS addToCart, SUM(name = 'ui_click') AS clicks
           FROM hits WHERE at >= ?`,
        )
        .bind(from)
        .first<Record<string, number | null>>(),
      db
        .prepare(`SELECT CAST(${bucket} AS INTEGER) AS b, COUNT(DISTINCT vid) AS visitors, SUM(name = 'page_view') AS views FROM hits WHERE at >= ? GROUP BY b ORDER BY b`)
        .bind(from)
        .all<{ b: number; visitors: number; views: number }>(),
      sessionsWith("page_view"),
      sessionsWith("view_item"),
      sessionsWith("add_to_cart"),
      sessionsWith("begin_checkout"),
      sessionsWith("purchase"),
      db
        .prepare(`SELECT COUNT(*) AS n, COALESCE(SUM(total), 0) AS total FROM orders WHERE created_at >= ? AND status NOT IN ('cancelled', 'returned')`)
        .bind(from)
        .first<{ n: number; total: number }>(),
      topOf("page_view", "path"),
      topOf("view_item"),
      topOf("add_to_cart"),
      top(`SELECT label || ' · ' || area AS key, COUNT(*) AS n FROM hits WHERE at >= ? AND name = 'ui_click' AND label != '' GROUP BY label, area ORDER BY n DESC LIMIT 10`),
      topOf("search"),
      top(`SELECT CASE WHEN source = '' THEN 'direct' ELSE source END AS key, COUNT(DISTINCT sid) AS n FROM hits WHERE at >= ? AND name = 'page_view' GROUP BY key ORDER BY n DESC LIMIT 8`),
      top(`SELECT device AS key, COUNT(DISTINCT vid) AS n FROM hits WHERE at >= ? AND device != '' GROUP BY device ORDER BY n DESC`),
      top(`SELECT city AS key, COUNT(DISTINCT vid) AS n FROM hits WHERE at >= ? AND city != '' GROUP BY city ORDER BY n DESC LIMIT 8`),
      db
        .prepare(`SELECT at, name, path, label, area, value, city, device, vid FROM hits WHERE at >= ? AND name NOT IN ('gallery_photo') ORDER BY at DESC LIMIT 40`)
        .bind(now - 30 * 60_000)
        .all<{ at: number; name: string; path: string; label: string; area: string; value: number; city: string; device: string; vid: string }>(),
    ]);

  const named = (rows: Count[]) => rows.map((r) => ({ key: productName(r.key), n: r.n }));
  const t = totals ?? {};

  return {
    range,
    from,
    now,
    live: { now: liveRows?.n ?? 0, pages: livePages.results },
    totals: {
      visitors: t.visitors ?? 0,
      sessions: t.sessions ?? 0,
      pageViews: t.pageViews ?? 0,
      productViews: t.productViews ?? 0,
      addToCart: t.addToCart ?? 0,
      clicks: t.clicks ?? 0,
      orders: orders?.n ?? 0,
      revenue: orders?.total ?? 0,
    },
    series: series.results,
    funnel: { visited, viewed, carted, checkout, bought },
    top: { pages, products: named(products), carted: named(addedProducts), clicks, searches, sources, devices, cities },
    // the last half hour, newest first; a visitor shows as a short tag, never as who they are
    feed: feed.results.map(({ vid, ...h }) => ({
      ...h,
      who: vid.slice(-4),
      label: h.name === "view_item" || h.name === "add_to_cart" || h.name === "select_item" || h.name === "add_to_wishlist" || h.name === "remove_from_cart" ? productName(h.label) : h.label,
    })),
  };
}

export type Traffic = Awaited<ReturnType<typeof traffic>>;
