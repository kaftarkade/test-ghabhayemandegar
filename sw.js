/* Service worker: background push notifications for Fani Messenger */
self.addEventListener("push", event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (_) {
    try { payload = { body: event.data ? event.data.text() : "" }; } catch (_) {}
  }
  const title = String(payload.title || "پیام‌رسان حلقات صالحین");
  const body = String(payload.body || "پیام جدید دریافت شد");
  const url = String(payload.url || "index.html");
  const key = String(payload.key || "");
  event.waitUntil(self.registration.showNotification(title, {
    body, data: { url, key }, tag: key || undefined,
    icon: "icon-192.png", badge: "icon-192.png",
    renotify: false, timestamp: Date.now()
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const data = event.notification && event.notification.data || {};
  const target = new URL(String(data.url || "index.html"), self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if ("focus" in client) {
        if (client.url.startsWith(self.location.origin)) {
          if (data.key) client.postMessage({ type: "open-chat", key: data.key, url: target });
          await client.focus();
          return;
        }
      }
    }
    await clients.openWindow(target);
  })());
});
self.addEventListener("notificationclose", () => {});
self.addEventListener("install", event => { event.waitUntil(self.skipWaiting()); });
self.addEventListener("activate", event => { event.waitUntil(self.clients.claim()); });
