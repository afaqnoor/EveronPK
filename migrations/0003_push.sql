-- Devices that get a phone/desktop notification for every new order (worker/push.ts).
CREATE TABLE IF NOT EXISTS push_subs (
  endpoint    TEXT PRIMARY KEY,           -- the browser's push-service address
  p256dh      TEXT NOT NULL,              -- the browser's public key
  auth        TEXT NOT NULL,              -- the browser's auth secret
  device      TEXT NOT NULL DEFAULT '',   -- e.g. "Android phone", to tell devices apart in the panel
  created_at  INTEGER NOT NULL,
  last_ok     INTEGER NOT NULL DEFAULT 0  -- last time a push went through
);
