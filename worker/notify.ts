import { site } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { orderText, type NewOrder } from "@/lib/orders";
import * as db from "./db";
import type { Env } from "./env";
import { sendPush, type PushResult } from "./push";

export const pushReady = (env: Env) => Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_JWK);

/**
 * Sends a notification to every device that turned on phone alerts. Devices whose subscription has
 * ended (the browser says 404/410) are removed.
 */
export async function pushAll(env: Env, message: { title: string; body: string; url: string; tag?: string }, only?: string): Promise<PushResult[]> {
  if (!pushReady(env)) return [];
  let privateJwk: JsonWebKey;
  try {
    privateJwk = JSON.parse(env.VAPID_PRIVATE_JWK!);
  } catch {
    console.error("VAPID_PRIVATE_JWK is not valid JSON");
    return [];
  }
  const vapid = { publicKey: env.VAPID_PUBLIC_KEY!, privateJwk, subject: `mailto:${site.email}` };
  const subs = (await db.pushSubs(env.DB)).filter((s) => !only || s.endpoint === only);
  const payload = JSON.stringify(message);
  const now = Date.now();
  return Promise.all(
    subs.map(async (s) => {
      const r = await sendPush({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, vapid);
      if (r.status === 404 || r.status === 410) await db.deletePushSub(env.DB, s.endpoint);
      else if (r.status >= 200 && r.status < 300) await db.pushWorked(env.DB, s.endpoint, now);
      else console.error("push failed", r.status, new URL(s.endpoint).host);
      return r;
    }),
  );
}

/**
 * New-order notifications. Each channel works once its secrets are set (see the Env comments);
 * with none set, orders still reach the database and the admin panel. A failure here never
 * affects the order itself.
 */
export async function notifyNewOrder(env: Env, order: NewOrder, adminUrl: string) {
  const text = orderText(order, adminUrl);
  const jobs: Promise<unknown>[] = [];

  jobs.push(
    pushAll(env, {
      title: `🛍️ New order ${order.ref} · ${formatPrice(order.total)}`,
      body: `${order.name}, ${order.city} · ${order.items.map((i) => `${i.name.replace(/^Everon /, "")} ×${i.qty}`).join(", ")} · ${order.payment}`,
      url: `/admin/#${order.ref}`,
      tag: order.ref,
    }),
  );

  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    jobs.push(
      fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
      }),
    );
  }

  if (env.RESEND_API_KEY && env.NOTIFY_EMAIL) {
    jobs.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${env.RESEND_API_KEY}` },
        body: JSON.stringify({
          // Resend's shared sender works without a domain; switch to orders@everonpk.com once the domain is verified there
          from: "Everon Orders <onboarding@resend.dev>",
          to: [env.NOTIFY_EMAIL],
          subject: `New order ${order.ref}: Rs ${order.total.toLocaleString("en-PK")}`,
          text,
        }),
      }),
    );
  }

  const results = await Promise.allSettled(jobs);
  for (const r of results) if (r.status === "rejected") console.error("notify failed", r.reason);
}
