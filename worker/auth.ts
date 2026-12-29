/**
 * Admin login: one password (the ADMIN_PASSWORD secret) and a signed session cookie.
 *
 * The cookie holds an expiry time and an HMAC signature of it, so it can't be forged or extended.
 * The signing key includes the password itself, so changing the password signs everyone out.
 */
const enc = new TextEncoder();
export const SESSION_COOKIE = "everon_admin";
export const SESSION_DAYS = 14;

const b64url = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

/** Compares two strings in time that doesn't depend on where they differ. */
export function sameString(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export async function sha256(text: string) {
  return b64url(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}

/** Password check, comparing hashes so the time taken says nothing about the password. */
export async function passwordMatches(given: string, real: string | undefined) {
  if (!real) return false;
  return sameString(await sha256(given), await sha256(real));
}

export const sessionKey = (env: { ADMIN_PASSWORD?: string; SESSION_SECRET?: string }) => `${env.SESSION_SECRET ?? ""}|${env.ADMIN_PASSWORD ?? ""}|everon-admin`;

export async function makeSession(key: string, now = Date.now()) {
  const exp = String(now + SESSION_DAYS * 86_400_000);
  return `${exp}.${await hmac(key, exp)}`;
}

export async function sessionValid(key: string, token: string | null, now = Date.now()) {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < now) return false;
  return sameString(sig, await hmac(key, exp));
}

export function readCookie(request: Request, name: string) {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export const sessionCookie = (token: string, secure: boolean) =>
  `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}${secure ? "; Secure" : ""}`;
export const clearCookie = (secure: boolean) => `${SESSION_COOKIE}=; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=0${secure ? "; Secure" : ""}`;
