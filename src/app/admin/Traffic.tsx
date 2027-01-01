"use client";

import { useCallback, useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";
import { isCounting, setCounting } from "@/lib/stats";
import type { Range } from "@/lib/visits";
import type { Traffic as Data } from "../../../worker/visits";

/**
 * Admin → Visitors: who is on the site right now, and for today / 7 / 30 days the visitors, pages,
 * most viewed and most added watches, clicks, searches, where people came from, devices and cities.
 * The numbers come from the store's own tracker (lib/stats.ts → worker/visits.ts) and refresh every
 * 15 seconds while this tab is open.
 */

const RANGES: { id: Range; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
];

const EVENT_TEXT: Record<string, string> = {
  page_view: "opened",
  view_item: "looked at",
  select_item: "tapped",
  add_to_cart: "added to cart",
  remove_from_cart: "removed from cart",
  view_cart: "opened the cart",
  begin_checkout: "started checkout",
  add_payment_info: "chose payment",
  checkout_error: "checkout problem",
  purchase: "placed an order",
  add_to_wishlist: "saved",
  remove_from_wishlist: "unsaved",
  search: "searched",
  filter: "filtered",
  sort: "sorted",
  contact: "contacted",
  sign_up: "signed up",
  ui_click: "clicked",
};

const ago = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  return m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`;
};

const pageName = (path: string) => (path === "/" ? "Home" : path.replace(/^\/|\/$/g, "").replace(/^product\//, "").replace(/-/g, " ") || path);

async function get(range: Range): Promise<{ status: number; data: Data | null }> {
  try {
    const res = await fetch(`/api/admin/traffic?range=${range}`, { credentials: "same-origin" });
    return { status: res.status, data: res.ok ? ((await res.json()) as Data) : null };
  } catch {
    return { status: 0, data: null };
  }
}

export function Traffic({ onSignedOut }: { onSignedOut: () => void }) {
  const [range, setRange] = useState<Range>("today");
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState(false);
  const [counting, setCountingState] = useState(true);

  const load = useCallback(async () => {
    const r = await get(range);
    if (r.status === 401) return onSignedOut();
    setError(!r.data);
    if (r.data) setData(r.data);
  }, [range, onSignedOut]);

  useEffect(() => {
    let live = true;
    const run = () => {
      if (live && document.visibilityState === "visible") void load();
    };
    const first = setTimeout(() => void load(), 0);
    const every = setInterval(run, 15_000);
    document.addEventListener("visibilitychange", run);
    return () => {
      live = false;
      clearTimeout(first);
      clearInterval(every);
      document.removeEventListener("visibilitychange", run);
    };
  }, [load]);

  useEffect(() => {
    let live = true;
    queueMicrotask(() => live && setCountingState(isCounting()));
    return () => {
      live = false;
    };
  }, []);

  const d = data?.range === range ? data : null;
  const f = d?.funnel;
  const conversion = f && f.visited ? ((f.bought / f.visited) * 100).toFixed(1) : "0.0";

  return (
    <div className="space-y-5">
      {/* live */}
      <section className="grid gap-3 lg:grid-cols-[18rem_1fr]">
        <div className="rounded-2xl bg-navy p-5 text-white">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-white/70">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4ade80] opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#4ade80]" />
            </span>
            On the site right now
          </p>
          <p className="mt-2 font-display text-5xl font-bold" data-testid="live-now">
            {data ? data.live.now : "–"}
          </p>
          <p className="text-xs text-white/70">{data ? `visitor${data.live.now === 1 ? "" : "s"} in the last 2 minutes` : "Loading…"}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 ring-1 ring-line">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">What they&apos;re looking at</p>
          {data?.live.pages.length ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {data.live.pages.map((p) => (
                <li key={p.key} className="rounded-full bg-mist px-3 py-1.5 text-sm">
                  <span className="font-semibold capitalize">{pageName(p.key)}</span> <span className="text-muted">· {p.n}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">Nobody right now. Share a product link and watch this fill in.</p>
          )}
        </div>
      </section>

      {/* range */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {RANGES.map((r) => (
            <button key={r.id} type="button" aria-pressed={range === r.id} className="chip min-h-10" onClick={() => setRange(r.id)}>
              {r.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted">{error ? "Couldn't refresh. Retrying…" : data ? "Refreshes every 15 seconds" : " "}</p>
      </div>

      {/* totals */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Tile label="Visitors" value={d?.totals.visitors} note={d ? `${d.totals.sessions} visits` : ""} />
        <Tile label="Page views" value={d?.totals.pageViews} />
        <Tile label="Watches viewed" value={d?.totals.productViews} />
        <Tile label="Added to cart" value={d?.totals.addToCart} />
        <Tile label="Orders" value={d?.totals.orders} note={d ? formatPrice(d.totals.revenue) : ""} />
        <Tile label="Order rate" value={d ? `${conversion}%` : undefined} note="of visits end in an order" />
      </section>

      {/* chart */}
      <section className="rounded-2xl bg-white p-5 ring-1 ring-line">
        <h2 className="text-sm font-bold">Visitors {range === "today" ? "by hour today" : "by day"}</h2>
        {d ? <Bars data={d} /> : <div className="mt-4 h-40 animate-pulse rounded-xl bg-mist" />}
      </section>

      {/* funnel */}
      {f && (
        <section className="rounded-2xl bg-white p-5 ring-1 ring-line">
          <h2 className="text-sm font-bold">From visit to order</h2>
          <p className="text-xs text-muted">How many visits reached each step</p>
          <ol className="mt-4 space-y-2.5">
            {(
              [
                ["Visited the site", f.visited],
                ["Looked at a watch", f.viewed],
                ["Added to cart", f.carted],
                ["Started checkout", f.checkout],
                ["Placed an order", f.bought],
              ] as const
            ).map(([label, n]) => (
              <li key={label} className="grid grid-cols-[9.5rem_1fr_4.5rem] items-center gap-3 text-sm">
                <span className="text-ink-soft">{label}</span>
                <span className="h-3 overflow-hidden rounded-full bg-mist">
                  <span className="block h-full rounded-full bg-navy" style={{ width: `${f.visited ? Math.max(n ? 2 : 0, (n / f.visited) * 100) : 0}%` }} />
                </span>
                <span className="text-right font-semibold tabular-nums">
                  {n} <span className="text-xs font-normal text-muted">{f.visited ? `${Math.round((n / f.visited) * 100)}%` : ""}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* lists */}
      {d && (
        <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <List title="Most viewed watches" rows={d.top.products} />
          <List title="Most added to cart" rows={d.top.carted} />
          <List title="Top pages" rows={d.top.pages.map((r) => ({ ...r, key: pageName(r.key) }))} capitalize />
          <List title="Most clicked" rows={d.top.clicks} />
          <List title="Searches" rows={d.top.searches} empty="No searches yet" />
          <List title="Where visitors came from" rows={d.top.sources} capitalize />
          <List title="Cities" rows={d.top.cities} />
          <List title="Devices" rows={d.top.devices} capitalize />
        </section>
      )}

      {/* feed */}
      {data && (
        <section className="rounded-2xl bg-white p-5 ring-1 ring-line">
          <h2 className="text-sm font-bold">Live activity</h2>
          <p className="text-xs text-muted">The last 30 minutes. Each visitor has a short tag so you can follow one visit.</p>
          {data.feed.length ? (
            <ul className="mt-3 divide-y divide-line text-sm">
              {data.feed.map((h, i) => (
                <li key={i} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 py-2">
                  <span className="w-20 shrink-0 text-xs text-muted">{ago(data.now - h.at)}</span>
                  <span className="rounded bg-mist px-1.5 font-mono text-xs">#{h.who}</span>
                  <span className={h.name === "purchase" ? "font-bold text-wa" : h.name === "add_to_cart" ? "font-semibold" : ""}>
                    {EVENT_TEXT[h.name] ?? h.name}{" "}
                    <strong>{h.name === "page_view" ? pageName(h.path) : h.label}</strong>
                    {h.value ? ` · ${formatPrice(h.value)}` : ""}
                  </span>
                  <span className="text-xs text-muted">
                    {[h.area, h.city, h.device].filter(Boolean).join(" · ")}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">Nothing in the last 30 minutes.</p>
          )}
        </section>
      )}

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-white p-4 text-sm ring-1 ring-line">
        <input
          type="checkbox"
          className="mt-0.5 h-5 w-5 accent-navy"
          checked={!counting}
          onChange={(e) => {
            setCounting(!e.target.checked);
            setCountingState(!e.target.checked);
          }}
        />
        <span>
          <span className="block font-semibold">Don&apos;t count my own visits on this device</span>
          <span className="block text-muted">Turned on automatically when you sign in here, so your own browsing doesn&apos;t inflate the numbers.</span>
        </span>
      </label>
    </div>
  );
}

function Tile({ label, value, note }: { label: string; value?: number | string; note?: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-line">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold tabular-nums">{value === undefined ? "–" : value}</p>
      <p className="text-xs text-muted">{note || " "}</p>
    </div>
  );
}

function List({ title, rows, empty = "Nothing yet", capitalize = false }: { title: string; rows: { key: string; n: number }[]; empty?: string; capitalize?: boolean }) {
  const max = rows[0]?.n ?? 0;
  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-line">
      <h2 className="text-sm font-bold">{title}</h2>
      {rows.length ? (
        <ol className="mt-3 space-y-2">
          {rows.map((r) => (
            <li key={r.key} className="text-sm">
              <div className="flex justify-between gap-3">
                <span className={`truncate ${capitalize ? "capitalize" : ""}`} title={r.key}>
                  {r.key}
                </span>
                <span className="font-semibold tabular-nums">{r.n}</span>
              </div>
              <span className="mt-1 block h-1.5 rounded-full bg-mist">
                <span className="block h-full rounded-full bg-gold" style={{ width: `${max ? (r.n / max) * 100 : 0}%` }} />
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-muted">{empty}</p>
      )}
    </div>
  );
}

/** Visitors per hour (today) or per day, as thin bars with a tooltip on hover or tap. */
function Bars({ data }: { data: Data }) {
  const [hover, setHover] = useState<number | null>(null);
  const PK = 5 * 3_600_000;
  const byBucket = new Map(data.series.map((s) => [s.b, s]));
  const points: { label: string; visitors: number; views: number }[] = [];
  if (data.range === "today") {
    // the whole day, so the bars keep their width; hours still to come are just empty
    for (let h = 0; h < 24; h++) {
      const s = byBucket.get(h);
      points.push({ label: `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`, visitors: s?.visitors ?? 0, views: s?.views ?? 0 });
    }
  } else {
    const first = Math.floor((data.from + PK) / 86_400_000);
    const days = data.range === "7d" ? 7 : 30;
    for (let i = 0; i < days; i++) {
      const s = byBucket.get(first + i);
      const label = new Intl.DateTimeFormat("en-PK", { day: "numeric", month: "short", timeZone: "UTC" }).format((first + i) * 86_400_000);
      points.push({ label, visitors: s?.visitors ?? 0, views: s?.views ?? 0 });
    }
  }
  const max = Math.max(1, ...points.map((p) => p.visitors));
  const shown = hover ?? null;
  const every = points.length > 14 ? (data.range === "today" ? 3 : Math.ceil(points.length / 8)) : 1;

  return (
    <div className="mt-4">
      <div className="h-5 text-sm">
        {shown !== null && points[shown] ? (
          <span>
            <strong>{points[shown].label}</strong>: {points[shown].visitors} visitor{points[shown].visitors === 1 ? "" : "s"}, {points[shown].views} page view
            {points[shown].views === 1 ? "" : "s"}
          </span>
        ) : (
          <span className="text-muted">Hover or tap a bar for the numbers · busiest: {max} visitors</span>
        )}
      </div>
      <div className="relative mt-2 flex h-40 items-end gap-[2px] border-b border-line" onMouseLeave={() => setHover(null)}>
        {points.map((p, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${p.label}: ${p.visitors} visitors`}
            className="group flex h-full min-w-0 flex-1 items-end"
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onClick={() => setHover(i)}
          >
            <span
              className={`mx-auto block w-[70%] max-w-6 rounded-t-[4px] transition-colors ${hover === i ? "bg-gold" : "bg-navy"}`}
              style={{ height: `${p.visitors ? Math.max(3, (p.visitors / max) * 100) : 0}%` }}
            />
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex gap-[2px] text-[0.6875rem] text-muted">
        {points.map((p, i) => (
          <span key={i} className="min-w-0 flex-1 truncate text-center">
            {i % every === 0 ? p.label : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
