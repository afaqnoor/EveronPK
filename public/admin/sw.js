/*
 * Everon admin: shows new-order notifications on this device, even when the admin panel is closed
 * and the phone is locked. Registered by the admin panel ("Turn on phone alerts"), scope /admin/.
 * The server (worker/push.ts) sends {title, body, url, tag}. Tapping the notification opens the order.
 */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { title: "New order", body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "New order on Everon";
  // after showing it, tell any open tab of the site (the admin panel refreshes its list straight away)
  const tellTabs = (shown) =>
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((wins) => wins.forEach((w) => w.postMessage({ type: "everon-push", shown: shown, title: title, tag: data.tag || "" })));
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      tag: data.tag || undefined,
      renotify: Boolean(data.tag),
      requireInteraction: true,
      icon: "/icon-192.png",
      // the small status-bar icon: Android shows only its shape in white, so it's the plain mark on
      // transparent (scripts/make-badge.mjs); the colour logo above is the big picture in the notification
      badge: "/admin/badge-96.png",
      vibrate: [200, 100, 200, 100, 300],
      data: { url: data.url || "/admin/" },
    })
      .then(
        () => true,
        (e) => String(e),
      )
      .then(tellTabs),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || "/admin/", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if (w.url.includes("/admin")) {
          return w.focus().then(() => w.navigate(url)).catch(() => self.clients.openWindow(url));
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
