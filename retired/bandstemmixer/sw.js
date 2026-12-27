// The app was taken down. Browsers that installed its Service Worker get this one on their next visit: it deletes
// the app's caches (with the AI model, about 170 MB), unregisters itself, and reloads the open pages.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("bandstemmixer-")).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: "window" }))
      .then((clients) => Promise.all(clients.map((c) => c.navigate(c.url).catch(() => {}))))
  );
});
