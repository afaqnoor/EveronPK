-- Orders placed on the site (see worker/db.ts). Times are milliseconds since 1970 (UTC).
CREATE TABLE IF NOT EXISTS orders (
  ref         TEXT PRIMARY KEY,           -- EV-XXXXXX, the same reference the customer sees
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  status      TEXT NOT NULL DEFAULT 'new', -- new, confirmed, shipped, delivered, cancelled, returned
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL,              -- 03xxxxxxxxx
  email       TEXT NOT NULL DEFAULT '',
  city        TEXT NOT NULL,
  address     TEXT NOT NULL,
  payment     TEXT NOT NULL,              -- "Cash on Delivery" or "Easypaisa"
  notes       TEXT NOT NULL DEFAULT '',
  items_json  TEXT NOT NULL,              -- [{slug, name, colour, price, qty, lineTotal}], priced by the server
  subtotal    INTEGER NOT NULL,
  delivery    INTEGER NOT NULL,
  total       INTEGER NOT NULL,
  paid        INTEGER NOT NULL DEFAULT 0, -- advance payment received (Easypaisa)
  tracking    TEXT NOT NULL DEFAULT '',   -- courier tracking number
  admin_note  TEXT NOT NULL DEFAULT '',
  country     TEXT NOT NULL DEFAULT '',   -- from Cloudflare, e.g. PK
  ip_hash     TEXT NOT NULL DEFAULT ''    -- a one-way hash, only for spam limits
);
CREATE INDEX IF NOT EXISTS orders_created ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS orders_status ON orders (status, created_at DESC);
CREATE INDEX IF NOT EXISTS orders_phone ON orders (phone);
CREATE INDEX IF NOT EXISTS orders_ip ON orders (ip_hash, created_at);

-- What happened to each order, newest last (status changes, payment, tracking, notes).
CREATE TABLE IF NOT EXISTS order_events (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  ref     TEXT NOT NULL,
  at      INTEGER NOT NULL,
  kind    TEXT NOT NULL,
  detail  TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS order_events_ref ON order_events (ref, at);

-- Failed admin logins, to slow down password guessing.
CREATE TABLE IF NOT EXISTS login_attempts (
  ip_hash TEXT NOT NULL,
  at      INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS login_attempts_ip ON login_attempts (ip_hash, at);
