import { orderText, type NewOrder } from "@/lib/orders";
import type { Env } from "./env";

/**
 * New-order notifications. Each channel works once its secrets are set (see the Env comments);
 * with none set, orders still reach the database and the admin panel. A failure here never
 * affects the order itself.
 */
export async function notifyNewOrder(env: Env, order: NewOrder, adminUrl: string) {
  const text = orderText(order, adminUrl);
  const jobs: Promise<unknown>[] = [];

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
