"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CloseIcon } from "@/components/Icons";

/**
 * "Turn on phone alerts": Web Push for new orders on this device (public/admin/sw.js shows them,
 * worker/push.ts sends them). Once on, a notification arrives for every new order even with the
 * admin panel closed and the phone locked. On iPhone, Apple only allows it after the admin has been
 * added to the Home Screen and opened from there (iOS 16.4+).
 */

type Device = { endpoint: string; device: string; createdAt: number; lastOk: number };
type State = "checking" | "unsupported" | "ios-install" | "not-configured" | "off" | "blocked" | "on" | "working";

const b64uToBytes = (text: string) => {
  const s = atob(text.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(text.length / 4) * 4, "="));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

function deviceName() {
  const ua = navigator.userAgent;
  const what = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? (/Mobile/.test(ua) ? "Android phone" : "Android tablet") : /Mac/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows computer" : "Computer";
  const browser = /Edg\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox\//.test(ua) ? "Firefox" : /CriOS|Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
  return browser ? `${what} · ${browser}` : what;
}

const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const standalone = () => window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

async function api<T>(path: string, body?: unknown): Promise<{ status: number; data: T | null }> {
  try {
    const res = await fetch(path, {
      method: body === undefined ? "GET" : "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, data: (await res.json().catch(() => null)) as T | null };
  } catch {
    return { status: 0, data: null };
  }
}

/** True while this device has phone alerts on: the panel then skips its own pop-up notification. */
export const pushOnHere = { current: false };

export function PushAlerts({ onTurnedOn }: { onTurnedOn?: () => void }) {
  const [state, setState] = useState<State>("checking");
  const [devices, setDevices] = useState<Device[]>([]);
  const [mine, setMine] = useState("");
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const key = useRef("");

  const refresh = useCallback(async () => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || typeof Notification === "undefined") {
      return setState(isIos() && !standalone() ? "ios-install" : "unsupported");
    }
    const r = await api<{ publicKey: string; devices: Device[] }>("/api/admin/push");
    if (r.status === 503) return setState("not-configured");
    if (!r.data) return setState("unsupported");
    key.current = r.data.publicKey;
    setDevices(r.data.devices);
    const reg = await navigator.serviceWorker.getRegistration("/admin/");
    const sub = await reg?.pushManager.getSubscription();
    const here = sub && r.data.devices.some((d) => d.endpoint === sub.endpoint) ? sub.endpoint : "";
    setMine(here);
    pushOnHere.current = Boolean(here);
    setState(here ? "on" : Notification.permission === "denied" ? "blocked" : "off");
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void refresh(), 0);
    return () => clearTimeout(t);
  }, [refresh]);

  const turnOn = async () => {
    setState("working");
    setNote("");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "blocked" : "off");
        return;
      }
      const reg = await navigator.serviceWorker.register("/admin/sw.js", { scope: "/admin/" });
      await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToBytes(key.current) });
      const r = await api("/api/admin/push/subscribe", { subscription: sub.toJSON(), device: deviceName() });
      if (r.status !== 200) throw new Error(`subscribe ${r.status}`);
      const t = await api<{ sent: number }>("/api/admin/push/test", { endpoint: sub.endpoint });
      setNote(t.data?.sent ? "Done! A test alert is on its way to this device." : "Alerts are on, but the test alert didn't go through. Try “Send a test alert”.");
      onTurnedOn?.();
      await refresh();
      setOpen(true);
    } catch (e) {
      console.error(e);
      setNote("Couldn't turn on alerts in this browser. On Android use Chrome; on iPhone add the admin to your Home Screen first.");
      setOpen(true);
      await refresh();
    }
  };

  const turnOff = async () => {
    setState("working");
    const reg = await navigator.serviceWorker.getRegistration("/admin/");
    const sub = await reg?.pushManager.getSubscription();
    if (sub) {
      await api("/api/admin/push/unsubscribe", { endpoint: sub.endpoint });
      await sub.unsubscribe().catch(() => {});
    }
    setNote("Phone alerts are off on this device.");
    await refresh();
  };

  const test = async (endpoint?: string) => {
    setNote("Sending…");
    const t = await api<{ sent: number; results: number[] }>("/api/admin/push/test", endpoint ? { endpoint } : {});
    setNote(t.data?.sent ? `Test alert sent to ${t.data.sent} device${t.data.sent === 1 ? "" : "s"}.` : "The test alert didn't go through. Turn alerts off and on again on that device.");
    await refresh();
  };

  const label =
    state === "on"
      ? "🔔 Phone alerts on"
      : state === "working"
        ? "Turning on…"
        : state === "checking"
          ? "🔔 Alerts"
          : state === "off"
            ? "🔔 Turn on phone alerts"
            : "🔔 Phone alerts";

  return (
    <div className="relative">
      <button
        type="button"
        data-testid="push-button"
        disabled={state === "working" || state === "checking"}
        className={`chip min-h-10 ${state === "off" ? "border-gold! bg-cream!" : ""}`}
        onClick={() => (state === "off" ? void turnOn() : setOpen((o) => !o))}
      >
        {label}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-[115] w-[min(22rem,calc(100vw-2rem))] rounded-2xl bg-white p-4 text-sm shadow-2xl ring-1 ring-line">
          <div className="flex items-start justify-between gap-3">
            <p className="font-bold">Phone alerts for new orders</p>
            <button type="button" aria-label="Close" className="text-muted hover:text-ink" onClick={() => setOpen(false)}>
              <CloseIcon size={18} />
            </button>
          </div>
          {note && <p className="mt-2 rounded-xl bg-cream p-2.5 text-ink-soft" role="status">{note}</p>}

          {state === "ios-install" && (
            <p className="mt-2 text-ink-soft">
              On iPhone, Apple allows alerts only from the Home Screen: tap <strong>Share</strong> → <strong>Add to Home Screen</strong>, open
              “Everon Admin” from there, sign in, and tap this button again. (iOS 16.4 or newer.)
            </p>
          )}
          {state === "unsupported" && <p className="mt-2 text-ink-soft">This browser can&apos;t show alerts. On Android use Chrome; on a computer use Chrome or Edge.</p>}
          {state === "not-configured" && <p className="mt-2 text-ink-soft">Phone alerts aren&apos;t set up on the server yet (the VAPID keys are missing).</p>}
          {state === "blocked" && (
            <p className="mt-2 text-ink-soft">
              Notifications are blocked for this site. Open the browser&apos;s site settings (the lock icon by the address), allow Notifications, then
              reload this page.
            </p>
          )}
          {state === "off" && (
            <button type="button" className="btn btn-dark mt-3 w-full" onClick={() => void turnOn()}>
              Turn on for this device
            </button>
          )}
          {state === "on" && (
            <div className="mt-2 space-y-2">
              <p className="text-ink-soft">
                This device gets a notification for every new order, even with this page closed and the phone locked.
              </p>
              <div className="flex gap-2">
                <button type="button" className="btn btn-dark min-h-10 flex-1 px-3 text-sm" onClick={() => void test(mine)}>
                  Send a test alert
                </button>
                <button type="button" className="btn btn-outline min-h-10 px-3 text-sm" onClick={() => void turnOff()}>
                  Turn off
                </button>
              </div>
            </div>
          )}

          {devices.length > 0 && (
            <div className="mt-4 border-t border-line pt-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Devices with alerts ({devices.length})</p>
              <ul className="mt-2 space-y-1.5">
                {devices.map((d) => (
                  <li key={d.endpoint} className="flex items-center justify-between gap-2">
                    <span>
                      {d.device || "Device"} {d.endpoint === mine && <span className="text-xs font-semibold text-wa">(this one)</span>}
                    </span>
                    <button type="button" className="text-xs font-semibold text-gold-deep hover:underline" onClick={() => void test(d.endpoint)}>
                      Test
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
