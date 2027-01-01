/**
 * Web Push: phone and desktop notifications for new orders, even when the admin panel is closed and
 * the phone is locked. The admin turns it on once per device (AdminApp → "Turn on phone alerts"); the
 * browser gives us a subscription (an address at Google/Apple/Mozilla's push service plus two keys),
 * stored in D1. For each new order we send every subscription an encrypted message.
 *
 * No extra packages: the message is encrypted as RFC 8291 (aes128gcm) and signed with VAPID (RFC 8292)
 * using the Worker's built-in Web Crypto. Keys: VAPID_PUBLIC_KEY (wrangler.jsonc vars, public) and
 * VAPID_PRIVATE_JWK (a secret). tests/push.test.ts decrypts a message the way a browser does.
 */

export type Subscription = { endpoint: string; keys: { p256dh: string; auth: string } };

const enc = new TextEncoder();
type Bytes = Uint8Array<ArrayBuffer>;

export const b64u = {
  encode(bytes: ArrayBuffer | Uint8Array) {
    const a = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let s = "";
    for (const b of a) s += String.fromCharCode(b);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },
  decode(text: string) {
    const s = atob(text.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(text.length / 4) * 4, "="));
    return Uint8Array.from(s, (c) => c.charCodeAt(0));
  },
};

const concat = (...parts: Uint8Array[]): Bytes => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of parts) {
    out.set(p, i);
    i += p.length;
  }
  return out;
};

async function hkdf(salt: Bytes, ikm: Bytes, info: Bytes, bytes: number) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, bytes * 8));
}

/** A subscription as the browser gives it, checked. Null if anything is off. */
export function readSubscription(body: unknown): Subscription | null {
  const b = (body as { subscription?: unknown } | null)?.subscription as Record<string, unknown> | undefined;
  const keys = b?.keys as Record<string, unknown> | undefined;
  const endpoint = typeof b?.endpoint === "string" ? b.endpoint : "";
  const p256dh = typeof keys?.p256dh === "string" ? keys.p256dh : "";
  const auth = typeof keys?.auth === "string" ? keys.auth : "";
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || endpoint.length > 800) return null;
  if (!/^[A-Za-z0-9_-]{80,100}$/.test(p256dh) || !/^[A-Za-z0-9_-]{16,32}$/.test(auth)) return null;
  if (b64u.decode(p256dh).length !== 65 || b64u.decode(auth).length !== 16) return null;
  return { endpoint, keys: { p256dh, auth } };
}

/**
 * Encrypts a message for one subscription (RFC 8291, one record). `fixed` is only for tests: a
 * known salt and sender key instead of fresh random ones.
 */
export async function encrypt(sub: Subscription, payload: string, fixed?: { salt: Bytes; keys: CryptoKeyPair }) {
  const uaPublic = b64u.decode(sub.keys.p256dh);
  const authSecret = b64u.decode(sub.keys.auth);
  const salt = fixed?.salt ?? crypto.getRandomValues(new Uint8Array(16));
  const server = fixed?.keys ?? ((await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"])) as CryptoKeyPair);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey("raw", server.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPublic, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, server.privateKey, 256));

  const ikm = await hkdf(authSecret, shared, concat(enc.encode("WebPush: info\0"), uaPublic, asPublic), 32);
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);

  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const plain = concat(enc.encode(payload), new Uint8Array([2])); // 2 = the last (only) record
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, plain));

  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, 4096);
  return concat(salt, rs, new Uint8Array([asPublic.length]), asPublic, cipher);
}

/** The VAPID "this is really the store" signature for one push service (valid 12 hours). */
export async function vapidHeader(endpoint: string, publicKey: string, privateJwk: JsonWebKey, subject: string, now = Date.now()) {
  const header = b64u.encode(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = b64u.encode(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: subject })));
  const key = await crypto.subtle.importKey("jwk", privateJwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(`${header}.${claims}`));
  return `vapid t=${header}.${claims}.${b64u.encode(sig)}, k=${publicKey}`;
}

export type PushResult = { endpoint: string; status: number };

/** Sends one message to one subscription. 404/410 mean the subscription is gone (app removed, alerts turned off). */
export async function sendPush(sub: Subscription, payload: string, vapid: { publicKey: string; privateJwk: JsonWebKey; subject: string }): Promise<PushResult> {
  try {
    const body = await encrypt(sub, payload);
    const res = await fetch(sub.endpoint, {
      method: "POST",
      headers: {
        authorization: await vapidHeader(sub.endpoint, vapid.publicKey, vapid.privateJwk, vapid.subject),
        "content-encoding": "aes128gcm",
        "content-type": "application/octet-stream",
        ttl: String(24 * 3600),
        urgency: "high",
      },
      body,
    });
    return { endpoint: sub.endpoint, status: res.status };
  } catch {
    return { endpoint: sub.endpoint, status: 0 };
  }
}
