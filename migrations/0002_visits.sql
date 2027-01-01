-- Visitor analytics for the admin panel (see worker/visits.ts). No IP addresses or names are stored:
-- a visitor is a random id the browser keeps (localStorage), a session a random id per tab.
CREATE TABLE IF NOT EXISTS hits (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  at       INTEGER NOT NULL,              -- ms since 1970 (UTC)
  vid      TEXT NOT NULL,                 -- visitor (random, per browser)
  sid      TEXT NOT NULL,                 -- session (random, per tab visit)
  name     TEXT NOT NULL,                 -- page_view, view_item, add_to_cart, ui_click, search, purchase…
  path     TEXT NOT NULL DEFAULT '',      -- page it happened on
  label    TEXT NOT NULL DEFAULT '',      -- product slug, button text or search words
  area     TEXT NOT NULL DEFAULT '',      -- part of the page (header, product, cart_drawer…)
  value    INTEGER NOT NULL DEFAULT 0,    -- rupees, when there is an amount
  source   TEXT NOT NULL DEFAULT '',      -- where the visit came from (first page view of a session)
  device   TEXT NOT NULL DEFAULT '',      -- mobile, tablet or desktop
  city     TEXT NOT NULL DEFAULT '',      -- from Cloudflare
  country  TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS hits_at ON hits (at);
CREATE INDEX IF NOT EXISTS hits_name_at ON hits (name, at);

-- Who is on the site right now: one row per visitor, updated on every page and every 45 s while the tab is open.
CREATE TABLE IF NOT EXISTS live (
  vid     TEXT PRIMARY KEY,
  at      INTEGER NOT NULL,
  path    TEXT NOT NULL DEFAULT '',
  city    TEXT NOT NULL DEFAULT '',
  device  TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS live_at ON live (at);
