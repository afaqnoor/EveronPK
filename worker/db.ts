import { isStatus, startOfPkDay, type NewOrder, type Order, type OrderEvent, type Status } from "@/lib/orders";
import type { D1Database } from "./env";

/** Reading and writing orders in D1 (schema: migrations/0001_orders.sql). */

type Row = {
  ref: string;
  created_at: number;
  updated_at: number;
  status: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  payment: string;
  notes: string;
  items_json: string;
  subtotal: number;
  delivery: number;
  total: number;
  paid: number;
  tracking: string;
  admin_note: string;
  country: string;
};

const COLUMNS = "ref, created_at, updated_at, status, name, phone, email, city, address, payment, notes, items_json, subtotal, delivery, total, paid, tracking, admin_note, country";

function toOrder(r: Row): Order {
  let items: Order["items"] = [];
  try {
    items = JSON.parse(r.items_json);
  } catch {
    /* keep it empty rather than break the list */
  }
  return {
    ref: r.ref,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    status: isStatus(r.status) ? r.status : "new",
    name: r.name,
    phone: r.phone,
    email: r.email,
    city: r.city,
    address: r.address,
    payment: r.payment,
    notes: r.notes,
    items,
    subtotal: r.subtotal,
    delivery: r.delivery,
    total: r.total,
    paid: Boolean(r.paid),
    tracking: r.tracking,
    adminNote: r.admin_note,
    country: r.country,
  };
}

/** Saves a new order. False if that reference is already taken. */
export async function insertOrder(db: D1Database, o: NewOrder, meta: { now: number; country: string; ipHash: string }) {
  const res = await db
    .prepare(
      `INSERT OR IGNORE INTO orders (ref, created_at, updated_at, status, name, phone, email, city, address, payment, notes, items_json, subtotal, delivery, total, country, ip_hash)
       VALUES (?, ?, ?, 'new', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(o.ref, meta.now, meta.now, o.name, o.phone, o.email, o.city, o.address, o.payment, o.notes, JSON.stringify(o.items), o.subtotal, o.delivery, o.total, meta.country, meta.ipHash)
    .run();
  const added = (res.meta?.changes ?? 0) > 0;
  if (added) await addEvent(db, o.ref, meta.now, "placed", `${o.payment}, Rs ${o.total}`);
  return added;
}

export async function getOrder(db: D1Database, ref: string) {
  const row = await db.prepare(`SELECT ${COLUMNS} FROM orders WHERE ref = ?`).bind(ref).first<Row>();
  return row ? toOrder(row) : null;
}

/** Same customer, same total, in the last 10 minutes: the same order sent twice. */
export async function findDuplicate(db: D1Database, o: NewOrder, now: number) {
  return db
    .prepare(`SELECT ref FROM orders WHERE phone = ? AND total = ? AND items_json = ? AND created_at > ? LIMIT 1`)
    .bind(o.phone, o.total, JSON.stringify(o.items), now - 10 * 60_000)
    .first<{ ref: string }>();
}

export async function recentOrdersFrom(db: D1Database, ipHash: string, since: number) {
  const r = await db.prepare(`SELECT COUNT(*) AS n FROM orders WHERE ip_hash = ? AND created_at > ?`).bind(ipHash, since).first<{ n: number }>();
  return r?.n ?? 0;
}

export async function listOrders(db: D1Database, opts: { status?: Status | "open"; q?: string; before?: number; limit: number }) {
  const where: string[] = [];
  const args: unknown[] = [];
  if (opts.status === "open") where.push(`status IN ('new', 'confirmed', 'shipped')`);
  else if (opts.status) {
    where.push(`status = ?`);
    args.push(opts.status);
  }
  if (opts.q) {
    // an order reference, a phone number (any format) or part of a name or city
    const digits = opts.q.replace(/\D/g, "").replace(/^92/, "0");
    where.push(`(ref LIKE ? OR name LIKE ? OR city LIKE ?${digits.length >= 4 ? " OR phone LIKE ?" : ""})`);
    const like = `%${opts.q.trim()}%`;
    args.push(like.toUpperCase(), like, like);
    if (digits.length >= 4) args.push(`%${digits}%`);
  }
  if (opts.before) {
    where.push(`created_at < ?`);
    args.push(opts.before);
  }
  const sql = `SELECT ${COLUMNS} FROM orders ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY created_at DESC LIMIT ?`;
  const res = await db
    .prepare(sql)
    .bind(...args, opts.limit)
    .all<Row>();
  return res.results.map(toOrder);
}

export async function getEvents(db: D1Database, ref: string): Promise<OrderEvent[]> {
  const res = await db.prepare(`SELECT at, kind, detail FROM order_events WHERE ref = ? ORDER BY at, id`).bind(ref).all<OrderEvent>();
  return res.results;
}

export function addEvent(db: D1Database, ref: string, at: number, kind: string, detail = "") {
  return db.prepare(`INSERT INTO order_events (ref, at, kind, detail) VALUES (?, ?, ?, ?)`).bind(ref, at, kind, detail.slice(0, 300)).run();
}

export type OrderChange = { status?: Status; paid?: boolean; tracking?: string; adminNote?: string };

/** Applies the admin's changes and records each one in the order's history. */
export async function updateOrder(db: D1Database, ref: string, change: OrderChange, now: number) {
  const before = await getOrder(db, ref);
  if (!before) return null;
  const sets: string[] = [];
  const args: unknown[] = [];
  const events: [string, string][] = [];
  if (change.status && change.status !== before.status) {
    sets.push("status = ?");
    args.push(change.status);
    events.push(["status", `${before.status} → ${change.status}`]);
  }
  if (change.paid !== undefined && change.paid !== before.paid) {
    sets.push("paid = ?");
    args.push(change.paid ? 1 : 0);
    events.push(["payment", change.paid ? "marked paid" : "marked unpaid"]);
  }
  if (change.tracking !== undefined && change.tracking !== before.tracking) {
    sets.push("tracking = ?");
    args.push(change.tracking);
    events.push(["tracking", change.tracking || "removed"]);
  }
  if (change.adminNote !== undefined && change.adminNote !== before.adminNote) {
    sets.push("admin_note = ?");
    args.push(change.adminNote);
    events.push(["note", change.adminNote || "cleared"]);
  }
  if (!sets.length) return before;
  sets.push("updated_at = ?");
  args.push(now);
  await db.batch([
    db
      .prepare(`UPDATE orders SET ${sets.join(", ")} WHERE ref = ?`)
      .bind(...args, ref),
    ...events.map(([kind, detail]) => db.prepare(`INSERT INTO order_events (ref, at, kind, detail) VALUES (?, ?, ?, ?)`).bind(ref, now, kind, detail.slice(0, 300))),
  ]);
  return getOrder(db, ref);
}

/** Removes an order and its history for good (test orders). False if there was no such order. */
export async function deleteOrder(db: D1Database, ref: string) {
  const [, res] = await db.batch([db.prepare(`DELETE FROM order_events WHERE ref = ?`).bind(ref), db.prepare(`DELETE FROM orders WHERE ref = ?`).bind(ref)]);
  return (res.meta?.changes ?? 0) > 0;
}

/** Numbers for the top of the admin panel. Cancelled and returned orders don't count as sales. */
export async function stats(db: D1Database, now: number) {
  const today = startOfPkDay(now);
  const sales = (since: number) =>
    db
      .prepare(`SELECT COUNT(*) AS orders, COALESCE(SUM(total), 0) AS total FROM orders WHERE created_at >= ? AND status NOT IN ('cancelled', 'returned')`)
      .bind(since)
      .first<{ orders: number; total: number }>();
  const [d, w, m, byStatus] = await Promise.all([
    sales(today),
    sales(today - 6 * 86_400_000),
    sales(today - 29 * 86_400_000),
    db.prepare(`SELECT status, COUNT(*) AS n FROM orders GROUP BY status`).all<{ status: string; n: number }>(),
  ]);
  return {
    today: d ?? { orders: 0, total: 0 },
    week: w ?? { orders: 0, total: 0 },
    month: m ?? { orders: 0, total: 0 },
    byStatus: Object.fromEntries(byStatus.results.map((r) => [r.status, r.n])) as Partial<Record<Status, number>>,
  };
}

/** Orders placed after a moment (newest first): the admin panel's new-order alerts. */
export async function ordersSince(db: D1Database, since: number) {
  const res = await db
    .prepare(`SELECT ref, created_at AS createdAt, name, city, total FROM orders WHERE created_at > ? ORDER BY created_at DESC LIMIT 10`)
    .bind(since)
    .all<{ ref: string; createdAt: number; name: string; city: string; total: number }>();
  return res.results;
}

export type PushRow = { endpoint: string; p256dh: string; auth: string; device: string; created_at: number; last_ok: number };

export function savePushSub(db: D1Database, s: { endpoint: string; p256dh: string; auth: string; device: string }, now: number) {
  return db
    .prepare(
      `INSERT INTO push_subs (endpoint, p256dh, auth, device, created_at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, device = excluded.device`,
    )
    .bind(s.endpoint, s.p256dh, s.auth, s.device, now)
    .run();
}
export async function pushSubs(db: D1Database) {
  return (await db.prepare(`SELECT endpoint, p256dh, auth, device, created_at, last_ok FROM push_subs ORDER BY created_at LIMIT 20`).all<PushRow>()).results;
}
export function deletePushSub(db: D1Database, endpoint: string) {
  return db.prepare(`DELETE FROM push_subs WHERE endpoint = ?`).bind(endpoint).run();
}
export function pushWorked(db: D1Database, endpoint: string, now: number) {
  return db.prepare(`UPDATE push_subs SET last_ok = ? WHERE endpoint = ?`).bind(now, endpoint).run();
}

export async function failedLogins(db: D1Database, ipHash: string, since: number) {
  const r = await db.prepare(`SELECT COUNT(*) AS n FROM login_attempts WHERE ip_hash = ? AND at > ?`).bind(ipHash, since).first<{ n: number }>();
  return r?.n ?? 0;
}
export function recordFailedLogin(db: D1Database, ipHash: string, now: number) {
  return db.batch([
    db.prepare(`INSERT INTO login_attempts (ip_hash, at) VALUES (?, ?)`).bind(ipHash, now),
    db.prepare(`DELETE FROM login_attempts WHERE at < ?`).bind(now - 86_400_000),
  ]);
}
