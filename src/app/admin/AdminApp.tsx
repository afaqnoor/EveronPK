"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatPrice } from "@/lib/format";
import { customerMessage, STATUSES, statusLabel, waNumber, type Order, type OrderEvent, type Status } from "@/lib/orders";
import { setCounting } from "@/lib/stats";
import { CloseIcon, SearchIcon, WhatsAppIcon } from "@/components/Icons";
import { PushAlerts, pushOnHere } from "./PushAlerts";
import { Traffic } from "./Traffic";

/**
 * Orders admin: sign in, see the numbers, find an order, move it along (confirm → ship → deliver),
 * message the customer on WhatsApp, mark Easypaisa payments and add the courier tracking number.
 * Covers the whole screen, so the shop's header and footer stay out of the way.
 *
 * Two views: Orders, and Visitors (Traffic.tsx). While the panel is open, a new order anywhere
 * rings a chime, pops up a card, shows a phone/desktop notification (once allowed) and puts
 * "(1) New order" in the tab title.
 */

type Stats = {
  today: { orders: number; total: number };
  week: { orders: number; total: number };
  month: { orders: number; total: number };
  byStatus: Partial<Record<Status, number>>;
};
type Tab = Status | "open" | "all";

const TABS: { id: Tab; label: string }[] = [
  { id: "open", label: "To do" },
  { id: "new", label: "New" },
  { id: "confirmed", label: "Confirmed" },
  { id: "shipped", label: "Shipped" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
  { id: "returned", label: "Returned" },
  { id: "all", label: "All" },
];

const statusStyle: Record<Status, string> = {
  new: "bg-[#fff4d6] text-[#7a5200] ring-[#e8c46a]",
  confirmed: "bg-[#e7f1fb] text-[#155a9c] ring-[#9cc3ea]",
  shipped: "bg-[#efe9fb] text-[#5b3aa6] ring-[#c4b2ee]",
  delivered: "bg-[#e3f5ea] text-[#0f7a41] ring-[#93d3ad]",
  cancelled: "bg-[#f3f4f6] text-[#4b5563] ring-[#d1d5db]",
  returned: "bg-[#fde8e8] text-[#a32020] ring-[#f1a7a7]",
};

/** The next step for each status, offered as the main button. */
const nextStep: Partial<Record<Status, Status>> = { new: "confirmed", confirmed: "shipped", shipped: "delivered" };

const when = (ms: number) =>
  new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(ms);

/** What the sign-in check's answer means for the screen. */
const meaning = (status: number) => (status === 200 ? "signed-in" : status === 401 ? "signed-out" : status === 503 ? "not-configured" : "offline") as "signed-in" | "signed-out" | "not-configured" | "offline";

async function call<T>(path: string, init?: RequestInit): Promise<{ status: number; data: T | null }> {
  try {
    const res = await fetch(path, { ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) }, credentials: "same-origin" });
    return { status: res.status, data: (await res.json().catch(() => null)) as T | null };
  } catch {
    return { status: 0, data: null };
  }
}

export function AdminApp() {
  const [state, setState] = useState<"checking" | "signed-out" | "signed-in" | "not-configured" | "offline">("checking");

  const check = useCallback(() => call("/api/admin/me").then((r) => setState(meaning(r.status))), []);
  useEffect(() => {
    let live = true;
    void call("/api/admin/me").then((r) => live && setState(meaning(r.status)));
    return () => {
      live = false;
    };
  }, []);

  return (
    <div data-no-track className="fixed inset-0 z-[100] overflow-y-auto bg-mist text-ink" data-lenis-prevent>
      {state === "checking" && <p className="p-10 text-center text-muted">Loading…</p>}
      {state === "signed-out" && <Login onDone={() => setState("signed-in")} />}
      {state === "signed-in" && <Shell onSignedOut={() => setState("signed-out")} />}
      {state === "not-configured" && (
        <Centered title="Admin panel not set up yet">
          The admin password hasn&apos;t been set. On the computer with the project, run <code className="rounded bg-cloud px-1.5 py-0.5">npx wrangler@4 secret put ADMIN_PASSWORD</code>{" "}
          and type a strong password.
        </Centered>
      )}
      {state === "offline" && (
        <Centered title="Can't reach the store's server">
          Check your internet connection and{" "}
          <button type="button" className="font-semibold underline" onClick={() => void check()}>
            try again
          </button>
          .
        </Centered>
      )}
    </div>
  );
}

function Centered({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto mt-24 max-w-md rounded-3xl bg-white p-8 text-center shadow-xl">
      <h1 className="font-display text-xl font-bold">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">{children}</p>
    </div>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="mx-auto mt-24 max-w-sm rounded-3xl bg-white p-8 shadow-xl"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const r = await call("/api/admin/login", { method: "POST", body: JSON.stringify({ password }) });
        setBusy(false);
        if (r.status === 200) return onDone();
        setError(r.status === 429 ? "Too many wrong tries. Wait 15 minutes and try again." : r.status === 401 ? "Wrong password." : "Something went wrong. Try again.");
      }}
    >
      <p className="font-display text-2xl font-bold">
        EVERON<span className="text-gold-deep">pk</span>
      </p>
      <h1 className="mt-1 text-sm font-semibold text-muted">Orders admin</h1>
      <label htmlFor="admin-pass" className="mb-1.5 mt-6 block text-sm font-semibold">
        Password
      </label>
      <input id="admin-pass" type="password" autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
      {error && <p className="mt-2 text-sm text-sale">{error}</p>}
      <button type="submit" disabled={busy || !password} className="btn btn-dark mt-5 w-full disabled:opacity-60">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

type Fresh = { ref: string; createdAt: number; name: string; city: string; total: number };

/** A short two-note chime made in the browser (no sound file to load). */
let audio: AudioContext | null = null;
function unlockSound() {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
  } catch {
    /* no Web Audio */
  }
}
function chime() {
  if (!audio) return;
  const t = audio.currentTime;
  [880, 1318.5].forEach((freq, i) => {
    const o = audio!.createOscillator();
    const g = audio!.createGain();
    o.frequency.value = freq;
    o.type = "sine";
    g.gain.setValueAtTime(0.0001, t + i * 0.18);
    g.gain.exponentialRampToValueAtTime(0.35, t + i * 0.18 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.18 + 0.6);
    o.connect(g).connect(audio!.destination);
    o.start(t + i * 0.18);
    o.stop(t + i * 0.18 + 0.65);
  });
}

const canNotify = () => typeof Notification !== "undefined";

function Shell({ onSignedOut }: { onSignedOut: () => void }) {
  const [view, setView] = useState<"orders" | "visitors">("orders");
  const [toasts, setToasts] = useState<Fresh[]>([]);
  const [unseen, setUnseen] = useState(0);
  const [reload, setReload] = useState(0);
  const seen = useRef(0);

  // the owner's own browsing on this device shouldn't count as visitors
  useEffect(() => setCounting(false), []);

  useEffect(() => {
    // browsers only allow sound after a tap or click on the page
    window.addEventListener("pointerdown", unlockSound);
    window.addEventListener("keydown", unlockSound);
    return () => {
      window.removeEventListener("pointerdown", unlockSound);
      window.removeEventListener("keydown", unlockSound);
    };
  }, []);

  // check for new orders every 15 s (also while the tab is in the background)
  useEffect(() => {
    let live = true;
    const poll = async () => {
      const r = await call<{ now: number; fresh: Fresh[] }>(`/api/admin/stats${seen.current ? `?since=${seen.current}` : ""}`);
      if (!live) return;
      if (r.status === 401) return onSignedOut();
      if (!r.data) return;
      if (!seen.current) {
        seen.current = r.data.now;
        return;
      }
      const fresh = r.data.fresh ?? [];
      if (!fresh.length) return;
      seen.current = Math.max(seen.current, ...fresh.map((o) => o.createdAt));
      setToasts((t) => [...fresh, ...t].slice(0, 4));
      setUnseen((n) => n + fresh.length);
      setReload((n) => n + 1);
      chime();
      navigator.vibrate?.([200, 100, 200]);
      // (a device with phone alerts on already gets the push notification; don't show it twice)
      if (canNotify() && Notification.permission === "granted" && !pushOnHere.current) {
        for (const o of fresh.slice(0, 3)) {
          try {
            const n = new Notification(`New order ${o.ref} · ${formatPrice(o.total)}`, { body: `${o.name}, ${o.city}`, tag: o.ref, icon: "/icon-192.png" });
            n.onclick = () => {
              window.focus();
              location.hash = o.ref;
              n.close();
            };
          } catch {
            /* some phones only allow notifications from an installed app */
          }
        }
      }
    };
    void poll();
    const every = setInterval(() => void poll(), 15_000);
    // a phone alert just arrived on this device (public/admin/sw.js): check now instead of waiting
    const onPush = (e: MessageEvent) => {
      if ((e.data as { type?: string } | null)?.type === "everon-push") void poll();
    };
    navigator.serviceWorker?.addEventListener("message", onPush);
    return () => {
      live = false;
      clearInterval(every);
      navigator.serviceWorker?.removeEventListener("message", onPush);
    };
  }, [onSignedOut]);

  // "(2) New order" in the tab title until you look at the panel
  useEffect(() => {
    const base = "Everon admin";
    document.title = unseen ? `(${unseen}) New order · ${base}` : base;
    const seenIt = () => document.visibilityState === "visible" && document.hasFocus() && setUnseen(0);
    window.addEventListener("focus", seenIt);
    document.addEventListener("visibilitychange", seenIt);
    return () => {
      window.removeEventListener("focus", seenIt);
      document.removeEventListener("visibilitychange", seenIt);
    };
  }, [unseen]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-5 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <p className="font-display text-xl font-bold">
            EVERON<span className="text-gold-deep">pk</span> <span className="text-base font-semibold text-muted">· Admin</span>
          </p>
          <nav className="flex rounded-full bg-white p-1 ring-1 ring-line" aria-label="Admin sections">
            {(
              [
                ["orders", "Orders"],
                ["visitors", "Visitors"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={view === id}
                onClick={() => setView(id)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${view === id ? "bg-navy text-white" : "text-ink-soft hover:text-ink"}`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex flex-wrap gap-2">
          <PushAlerts
            onTurnedOn={unlockSound}
          />
          <button
            type="button"
            className="chip min-h-10"
            onClick={async () => {
              await call("/api/admin/logout", { method: "POST" });
              onSignedOut();
            }}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="mt-5">{view === "orders" ? <Dashboard onSignedOut={onSignedOut} reload={reload} /> : <Traffic onSignedOut={onSignedOut} />}</div>

      {/* new-order pop-ups */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[120] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2" aria-live="assertive">
        {toasts.map((o) => (
          <div key={o.ref} className="pointer-events-auto flex items-start gap-3 rounded-2xl bg-navy p-4 text-white shadow-2xl">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold text-navy-deep" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 7h12l1 13H5L6 7Z" />
                <path d="M9 7a3 3 0 0 1 6 0" />
              </svg>
            </span>
            <button
              type="button"
              className="min-w-0 flex-1 text-left"
              onClick={() => {
                setView("orders");
                location.hash = o.ref;
                setToasts((t) => t.filter((x) => x.ref !== o.ref));
              }}
            >
              <span className="block font-bold">New order {o.ref}</span>
              <span className="block truncate text-sm text-white/80">
                {o.name}, {o.city} · {formatPrice(o.total)}
              </span>
              <span className="mt-1 block text-xs font-semibold text-gold">Open order →</span>
            </button>
            <button type="button" aria-label="Dismiss" className="text-white/60 hover:text-white" onClick={() => setToasts((t) => t.filter((x) => x.ref !== o.ref))}>
              <CloseIcon size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Dashboard({ onSignedOut, reload }: { onSignedOut: () => void; reload: number }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tab, setTab] = useState<Tab>("open");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [openRef, setOpenRef] = useState<string | null>(null);
  const [updated, setUpdated] = useState(0);
  const [deleted, setDeleted] = useState("");
  const PAGE = 50;

  const load = useCallback(
    async (before?: number) => {
      const params = new URLSearchParams({ limit: String(PAGE) });
      if (tab !== "all") params.set("status", tab);
      if (q.trim()) params.set("q", q.trim());
      if (before) params.set("before", String(before));
      const [o, s] = await Promise.all([call<{ orders: Order[] }>(`/api/admin/orders?${params}`), before ? null : call<Stats>("/api/admin/stats")]);
      if (o.status === 401) return onSignedOut();
      const list = o.data?.orders ?? [];
      setOrders((prev) => (before ? [...prev, ...list] : list));
      setMore(list.length === PAGE);
      if (s?.data) setStats(s.data);
      setLoading(false);
      setUpdated(Date.now());
    },
    [tab, q, onSignedOut],
  );

  // reload when the tab or search changes (search waits until typing stops), and every minute
  useEffect(() => {
    const t = setTimeout(() => void load(), q ? 350 : 0);
    const every = setInterval(() => void load(), 60_000);
    return () => {
      clearTimeout(t);
      clearInterval(every);
    };
  }, [load, q, reload]);

  // a link like /admin/#EV-ABC123 (from the new-order notification) opens that order
  useEffect(() => {
    const fromHash = () => {
      const ref = decodeURIComponent(location.hash.slice(1));
      if (/^EV-[A-Z0-9]{6}$/.test(ref)) setOpenRef(ref);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const counts = stats?.byStatus ?? {};
  const tabCount = (t: Tab) => (t === "all" ? undefined : t === "open" ? (counts.new ?? 0) + (counts.confirmed ?? 0) + (counts.shipped ?? 0) : counts[t]);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted">{updated ? `Updated ${when(updated)} · new orders show up within 15 seconds` : " "}</p>
        <button type="button" className="chip min-h-9" onClick={() => void load()}>
          Refresh
        </button>
      </div>

      {/* numbers */}
      <section className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Today" orders={stats?.today.orders} total={stats?.today.total} />
        <StatCard label="Last 7 days" orders={stats?.week.orders} total={stats?.week.total} />
        <StatCard label="Last 30 days" orders={stats?.month.orders} total={stats?.month.total} />
        <div className="rounded-2xl bg-navy p-4 text-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Waiting for you</p>
          <p className="mt-1 font-display text-3xl font-bold">{counts.new ?? 0}</p>
          <p className="text-xs text-white/70">new orders to confirm</p>
        </div>
      </section>

      {/* tabs + search */}
      <section className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {TABS.map((t) => {
            const n = tabCount(t.id);
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={tab === t.id}
                onClick={() => {
                  setLoading(true);
                  setTab(t.id);
                }}
                className="chip min-h-10 shrink-0"
              >
                {t.label}
                {n ? <span className="rounded-full bg-gold px-1.5 text-[0.6875rem] font-extrabold text-navy-deep">{n}</span> : null}
              </button>
            );
          })}
        </div>
        <label className="relative block lg:w-72">
          <span className="sr-only">Search orders</span>
          <SearchIcon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order no., phone, name or city" className="field rounded-full! pl-10" />
        </label>
      </section>

      {deleted && (
        <p role="status" className="mt-4 rounded-xl bg-navy px-4 py-3 text-sm font-semibold text-white">
          Order {deleted} deleted.
        </p>
      )}

      {/* list */}
      <section className="mt-4">
        {loading ? (
          <p className="py-16 text-center text-muted">Loading orders…</p>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-line bg-white py-16 text-center">
            <p className="font-semibold">No orders here yet</p>
            <p className="mt-1 text-sm text-muted">{q ? "Nothing matches that search." : "New orders from the website appear here straight away."}</p>
          </div>
        ) : (
          <ul className="grid gap-2.5">
            {orders.map((o) => (
              <li key={o.ref}>
                <button
                  type="button"
                  onClick={() => setOpenRef(o.ref)}
                  className="grid w-full gap-1 rounded-2xl bg-white p-4 text-left shadow-[0_1px_2px_rgb(15_26_46/0.05)] ring-1 ring-line transition hover:ring-gold sm:grid-cols-[8.5rem_1fr_auto] sm:items-center sm:gap-4"
                >
                  <span>
                    <span className="block font-mono text-sm font-bold">{o.ref}</span>
                    <span className="block text-xs text-muted">{when(o.createdAt)}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">
                      {o.name} <span className="font-normal text-muted">· {o.city}</span>
                    </span>
                    <span className="block truncate text-sm text-ink-soft">{o.items.map((i) => `${i.name.replace(/^Everon /, "")} ×${i.qty}`).join(", ")}</span>
                  </span>
                  <span className="flex items-center gap-2 sm:justify-end">
                    <span className="font-bold">{formatPrice(o.total)}</span>
                    {/easypaisa/i.test(o.payment) && (
                      <span className={`rounded-full px-2 py-0.5 text-[0.6875rem] font-bold ${o.paid ? "bg-[#e3f5ea] text-[#0f7a41]" : "bg-[#fff4d6] text-[#7a5200]"}`}>
                        {o.paid ? "Paid" : "Easypaisa"}
                      </span>
                    )}
                    <StatusPill status={o.status} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {more && !loading && (
          <button type="button" className="btn btn-outline mx-auto mt-5 flex" onClick={() => void load(orders[orders.length - 1]?.createdAt)}>
            Show older orders
          </button>
        )}
      </section>

      {openRef && (
        <OrderPanel
          refId={openRef}
          onClose={() => {
            setOpenRef(null);
            if (location.hash) history.replaceState(null, "", location.pathname);
          }}
          onChanged={(o) => {
            setOrders((list) => list.map((x) => (x.ref === o.ref ? o : x)));
            void load();
          }}
          onDeleted={(ref) => {
            setOrders((list) => list.filter((x) => x.ref !== ref));
            setOpenRef(null);
            if (location.hash) history.replaceState(null, "", location.pathname);
            setDeleted(ref);
            setTimeout(() => setDeleted(""), 4000);
            void load();
          }}
          onSignedOut={onSignedOut}
        />
      )}
    </div>
  );
}

function StatCard({ label, orders, total }: { label: string; orders?: number; total?: number }) {
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-line">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold">{total === undefined ? "–" : formatPrice(total)}</p>
      <p className="text-xs text-muted">{orders === undefined ? " " : `${orders} order${orders === 1 ? "" : "s"}`}</p>
    </div>
  );
}

function StatusPill({ status }: { status: Status }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${statusStyle[status]}`}>{statusLabel[status]}</span>;
}

function OrderPanel({
  refId,
  onClose,
  onChanged,
  onDeleted,
  onSignedOut,
}: {
  refId: string;
  onClose: () => void;
  onChanged: (o: Order) => void;
  onDeleted: (ref: string) => void;
  onSignedOut: () => void;
}) {
  const [order, setOrder] = useState<Order | null>(null);
  const [events, setEvents] = useState<OrderEvent[]>([]);
  const [missing, setMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tracking, setTracking] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState("");
  const panel = useRef<HTMLDivElement>(null);

  const apply = useCallback((o: Order, ev: OrderEvent[]) => {
    setOrder(o);
    setEvents(ev);
    setTracking(o.tracking);
    setNote(o.adminNote);
  }, []);

  useEffect(() => {
    let live = true;
    void call<{ order: Order; events: OrderEvent[] }>(`/api/admin/orders/${refId}`).then((r) => {
      if (!live) return;
      if (r.status === 401) return onSignedOut();
      if (r.data?.order) apply(r.data.order, r.data.events);
      else setMissing(true);
    });
    return () => {
      live = false;
    };
  }, [refId, apply, onSignedOut]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    panel.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const save = async (change: Partial<Pick<Order, "status" | "paid" | "tracking" | "adminNote">>) => {
    setSaving(true);
    const r = await call<{ order: Order; events: OrderEvent[] }>(`/api/admin/orders/${refId}`, { method: "PATCH", body: JSON.stringify(change) });
    setSaving(false);
    if (r.status === 401) return onSignedOut();
    if (r.data?.order) {
      apply(r.data.order, r.data.events);
      onChanged(r.data.order);
    }
  };

  const copy = async (what: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  const wa = useMemo(() => {
    if (!order) return "";
    const n = waNumber(order.phone);
    return n ? `https://wa.me/${n}?text=${encodeURIComponent(customerMessage(order, order.status))}` : "";
  }, [order]);

  const next = order ? nextStep[order.status] : undefined;
  const easypaisa = order ? /easypaisa/i.test(order.payment) : false;

  return (
    <div className="fixed inset-0 z-[110] flex justify-end bg-night/50" onClick={onClose}>
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={`Order ${refId}`}
        className="h-full w-full max-w-xl overflow-y-auto bg-white shadow-2xl outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white/95 px-5 py-3.5 backdrop-blur">
          <div>
            <p className="font-mono text-lg font-bold">{refId}</p>
            {order && <p className="text-xs text-muted">Placed {when(order.createdAt)}</p>}
          </div>
          <button type="button" aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-cloud" onClick={onClose}>
            <CloseIcon size={22} />
          </button>
        </div>

        {missing && <p className="p-8 text-center text-muted">This order wasn&apos;t found.</p>}
        {!order && !missing && <p className="p-8 text-center text-muted">Loading…</p>}

        {order && (
          <div className="space-y-6 p-5">
            {/* status */}
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={order.status} />
              {next && (
                <button type="button" disabled={saving} className="btn btn-dark min-h-10 px-4 text-sm disabled:opacity-60" onClick={() => void save({ status: next })}>
                  Mark as {statusLabel[next].toLowerCase()}
                </button>
              )}
              <select
                aria-label="Change status"
                className="field min-h-10! w-auto! py-1.5! text-sm"
                value={order.status}
                disabled={saving}
                onChange={(e) => void save({ status: e.target.value as Status })}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {statusLabel[s]}
                  </option>
                ))}
              </select>
            </div>

            {/* customer */}
            <section className="rounded-2xl bg-mist p-4">
              <p className="font-semibold">{order.name}</p>
              <p className="text-sm">
                <a href={`tel:${order.phone}`} className="underline underline-offset-2">
                  {order.phone}
                </a>
                {order.email && <span className="text-muted"> · {order.email}</span>}
              </p>
              <p className="mt-2 text-sm text-ink-soft">
                {order.address}, <strong className="text-ink">{order.city}</strong>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-wa min-h-10 px-4 text-sm">
                    <WhatsAppIcon size={18} /> WhatsApp: {order.status === "new" ? "confirm order" : `"${statusLabel[order.status]}" message`}
                  </a>
                )}
                <button type="button" className="chip min-h-10" onClick={() => void copy("address", `${order.name}\n${order.phone}\n${order.address}, ${order.city}`)}>
                  {copied === "address" ? "Copied ✓" : "Copy address"}
                </button>
              </div>
            </section>

            {/* items */}
            <section>
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted">Order</h2>
              <ul className="mt-2 divide-y divide-line">
                {order.items.map((i) => (
                  <li key={i.slug} className="flex justify-between gap-3 py-2.5 text-sm">
                    <span>
                      <a href={`/product/${i.slug}/`} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">
                        {i.name}
                      </a>
                      <span className="text-muted">
                        {" "}
                        · {i.colour} · {formatPrice(i.price)} × {i.qty}
                      </span>
                    </span>
                    <span className="font-semibold">{formatPrice(i.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-2 space-y-1 border-t border-line pt-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Delivery</dt>
                  <dd>{order.delivery ? formatPrice(order.delivery) : "Free"}</dd>
                </div>
                <div className="flex justify-between text-base font-bold">
                  <dt>Total</dt>
                  <dd>{formatPrice(order.total)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Payment</dt>
                  <dd>{order.payment}</dd>
                </div>
              </dl>
              {order.notes && <p className="mt-3 rounded-xl bg-cream p-3 text-sm">Customer note: {order.notes}</p>}
            </section>

            {/* payment */}
            {easypaisa && (
              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line p-4">
                <input type="checkbox" className="h-5 w-5 accent-navy" checked={order.paid} disabled={saving} onChange={(e) => void save({ paid: e.target.checked })} />
                <span>
                  <span className="block font-semibold">Easypaisa payment received</span>
                  <span className="block text-sm text-muted">Tick once the {formatPrice(order.total)} has arrived.</span>
                </span>
              </label>
            )}

            {/* tracking + note */}
            <section className="grid gap-4">
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void save({ tracking });
                }}
              >
                <label className="flex-1">
                  <span className="mb-1.5 block text-sm font-semibold">Courier tracking number</span>
                  <input className="field" value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="e.g. from PostEx or Trax" maxLength={60} />
                </label>
                <button type="submit" disabled={saving || tracking === order.tracking} className="btn btn-outline self-end disabled:opacity-50">
                  Save
                </button>
              </form>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void save({ adminNote: note });
                }}
              >
                <label>
                  <span className="mb-1.5 block text-sm font-semibold">Private note</span>
                  <textarea className="field min-h-20" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Only you see this" />
                </label>
                <button type="submit" disabled={saving || note === order.adminNote} className="btn btn-outline mt-2 disabled:opacity-50">
                  Save note
                </button>
              </form>
            </section>

            <DeleteOrder refId={refId} onDeleted={onDeleted} onSignedOut={onSignedOut} />

            {/* history */}
            <section>
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted">History</h2>
              <ol className="mt-2 space-y-1.5 text-sm">
                {events.map((ev, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="w-28 shrink-0 text-muted">{when(ev.at)}</span>
                    <span>
                      <strong className="capitalize">{ev.kind}</strong> {ev.detail}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

/** "Delete order", at the bottom of an order: asks for the admin password again, then removes it for good. */
function DeleteOrder({ refId, onDeleted, onSignedOut }: { refId: string; onDeleted: (ref: string) => void; onSignedOut: () => void }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!open) {
    return (
      <button type="button" className="text-sm font-semibold text-sale hover:underline" onClick={() => setOpen(true)}>
        Delete this order…
      </button>
    );
  }
  return (
    <form
      className="rounded-2xl border border-sale/40 bg-sale/5 p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        const r = await call(`/api/admin/orders/${refId}`, { method: "DELETE", body: JSON.stringify({ password }) });
        setBusy(false);
        if (r.status === 200) return onDeleted(refId);
        if (r.status === 401) return onSignedOut();
        setError(r.status === 403 ? "Wrong password." : r.status === 429 ? "Too many wrong tries. Wait 15 minutes." : r.status === 404 ? "This order was already deleted." : "Couldn't delete. Try again.");
      }}
    >
      <p className="font-semibold text-sale">Delete order {refId}?</p>
      <p className="mt-1 text-sm text-ink-soft">
        It disappears from the panel and the sales numbers for good, with its history. Use this for test orders; for a real order that
        didn&apos;t go ahead, mark it <strong>Cancelled</strong> instead, so you keep the record.
      </p>
      <label className="mt-3 block">
        <span className="mb-1.5 block text-sm font-semibold">Admin password, to confirm</span>
        <input type="password" autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
      </label>
      {error && <p className="mt-2 text-sm text-sale">{error}</p>}
      <div className="mt-3 flex gap-2">
        <button type="submit" disabled={busy || !password} className="btn min-h-10 bg-sale px-4 text-sm text-white hover:opacity-90 disabled:opacity-60">
          {busy ? "Deleting…" : "Delete for good"}
        </button>
        <button
          type="button"
          className="btn btn-outline min-h-10 px-4 text-sm"
          onClick={() => {
            setOpen(false);
            setPassword("");
            setError("");
          }}
        >
          Keep it
        </button>
      </div>
    </form>
  );
}
