import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { b64u, encrypt, readSubscription, vapidHeader, type Subscription } from "../worker/push";

const enc = new TextEncoder();
type Bytes = Uint8Array<ArrayBuffer>;
const P256 = { name: "ECDH", namedCurve: "P-256" } as const;

async function hkdf(salt: Bytes, ikm: Bytes, info: Bytes, bytes: number) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, bytes * 8));
}

/** A browser's side: its own key pair and auth secret, and decrypting what the server sent (RFC 8291). */
async function browser() {
  const keys = (await crypto.subtle.generateKey(P256, true, ["deriveBits"])) as CryptoKeyPair;
  const uaPublic = new Uint8Array(await crypto.subtle.exportKey("raw", keys.publicKey));
  const auth = crypto.getRandomValues(new Uint8Array(16));
  const sub: Subscription = { endpoint: "https://fcm.googleapis.com/fcm/send/abc123", keys: { p256dh: b64u.encode(uaPublic), auth: b64u.encode(auth) } };
  const decrypt = async (body: Bytes) => {
    const salt = body.slice(0, 16);
    const rs = new DataView(body.buffer, body.byteOffset + 16, 4).getUint32(0);
    const idlen = body[20];
    const asPublic = body.slice(21, 21 + idlen);
    const cipher = body.slice(21 + idlen);
    const asKey = await crypto.subtle.importKey("raw", asPublic, P256, false, []);
    const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: asKey }, keys.privateKey, 256));
    const info = new Uint8Array([...enc.encode("WebPush: info\0"), ...uaPublic, ...asPublic]);
    const ikm = await hkdf(auth, shared, info, 32);
    const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
    const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
    const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["decrypt"]);
    const plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce }, key, cipher));
    assert.equal(plain[plain.length - 1], 2, "last-record delimiter");
    return { rs, idlen, text: new TextDecoder().decode(plain.slice(0, -1)) };
  };
  return { sub, decrypt };
}

describe("web push", () => {
  it("encrypts a message that the browser can read", async () => {
    const b = await browser();
    const msg = JSON.stringify({ title: "New order EV-ABC123 · Rs 2,650", body: "Bilal Raza, Lahore", url: "/admin/#EV-ABC123" });
    const out = await b.decrypt(await encrypt(b.sub, msg));
    assert.equal(out.text, msg);
    assert.equal(out.rs, 4096);
    assert.equal(out.idlen, 65);
  });

  it("uses a fresh key and salt for every message", async () => {
    const b = await browser();
    const [x, y] = await Promise.all([encrypt(b.sub, "hi"), encrypt(b.sub, "hi")]);
    assert.notDeepEqual(x.slice(0, 16), y.slice(0, 16));
    assert.notDeepEqual(x.slice(21, 86), y.slice(21, 86));
  });

  it("signs a VAPID token the push service can check", async () => {
    const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"])) as CryptoKeyPair;
    const pub = b64u.encode(await crypto.subtle.exportKey("raw", pair.publicKey));
    const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
    const h = await vapidHeader("https://fcm.googleapis.com/fcm/send/abc", pub, jwk, "mailto:test@example.com", 1_700_000_000_000);
    const m = h.match(/^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/);
    assert.ok(m);
    const [, head, claims, sig, k] = m;
    assert.equal(k, pub);
    const c = JSON.parse(new TextDecoder().decode(b64u.decode(claims)));
    assert.equal(c.aud, "https://fcm.googleapis.com");
    assert.equal(c.exp, 1_700_000_000 + 12 * 3600);
    assert.equal(c.sub, "mailto:test@example.com");
    const ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pair.publicKey, b64u.decode(sig), enc.encode(`${head}.${claims}`));
    assert.ok(ok, "signature verifies with the public key");
  });

  it("accepts only a real-looking subscription", async () => {
    const b = await browser();
    assert.deepEqual(readSubscription({ subscription: b.sub }), b.sub);
    assert.equal(readSubscription({ subscription: { ...b.sub, endpoint: "http://insecure.example/x" } }), null);
    assert.equal(readSubscription({ subscription: { ...b.sub, keys: { p256dh: "short", auth: b.sub.keys.auth } } }), null);
    assert.equal(readSubscription({ subscription: { ...b.sub, keys: { p256dh: b.sub.keys.p256dh, auth: "" } } }), null);
    assert.equal(readSubscription(null), null);
  });
});
